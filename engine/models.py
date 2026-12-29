"""Makes the files in public/models from the published networks. Needs numpy and onnx.

    python3 engine/models.py isnet-general-use.onnx realesr-general-x4v3.pth public/models

isnet-general-use.onnx:   github.com/danielgatis/rembg, release v0.0.0 (made by the DIS project)
realesr-general-x4v3.pth: github.com/xinntao/Real-ESRGAN, release v0.2.5.0
"""

import io
import pathlib
import pickle
import sys
import zipfile

import numpy as np
import onnx
from onnx import helper, numpy_helper

PART = 15_600_000


def cutout(source: str) -> bytes:
    """The same network with its large weights in 8 bits, a quarter of the size."""
    model = onnx.load(source)
    graph = model.graph
    large = {node.input[1] for node in graph.node if node.op_type == "Conv"}
    weights, first = [], []
    for weight in graph.initializer:
        values = numpy_helper.to_array(weight)
        if weight.name not in large or values.dtype != np.float32 or values.size <= 2000:
            weights.append(weight)
            continue
        # One scale for each output channel keeps the difference tiny.
        scale = np.abs(values).reshape(values.shape[0], -1).max(1) / 127
        scale[scale == 0] = 1
        small = np.clip(np.round(values / scale.reshape(-1, 1, 1, 1)), -127, 127).astype(np.int8)
        name = weight.name
        weights += [
            numpy_helper.from_array(small, f"{name}_q"),
            numpy_helper.from_array(scale.astype(np.float32), f"{name}_s"),
            numpy_helper.from_array(np.zeros(values.shape[0], np.int8), f"{name}_z"),
        ]
        first.append(helper.make_node("DequantizeLinear", [f"{name}_q", f"{name}_s", f"{name}_z"], [name], axis=0))

    # Of the masks it can return, only the finest is needed.
    needed, nodes = {graph.output[0].name}, []
    for node in reversed([*first, *graph.node]):
        if any(name in needed for name in node.output):
            nodes.append(node)
            needed.update(node.input)
    output = graph.output[0]
    for field, values in ((graph.output, [output]), (graph.node, nodes[::-1]), (graph.initializer, [w for w in weights if w.name in needed])):
        del field[:]
        field.extend(values)
    for version in model.opset_import:
        if version.domain in ("", "ai.onnx") and version.version < 13:
            model = onnx.version_converter.convert_version(model, 13)
            break
    onnx.checker.check_model(model)
    return model.SerializeToString()


class Checkpoint(pickle.Unpickler):
    """Reads the numbers of a PyTorch file without PyTorch, and nothing else from it."""

    def __init__(self, file: zipfile.ZipFile):
        self.file, self.root = file, file.namelist()[0].split("/")[0]
        super().__init__(io.BytesIO(file.read(f"{self.root}/data.pkl")))

    def find_class(self, module, name):
        if name == "_rebuild_tensor_v2":
            return lambda data, offset, size, stride, *_: np.ndarray(size, np.float32, data.tobytes(), offset * 4, [s * 4 for s in stride]).copy()
        if (module, name) == ("collections", "OrderedDict"):
            return super().find_class(module, name)
        return name

    def persistent_load(self, key):
        return np.frombuffer(self.file.read(f"{self.root}/data/{key[2]}"), np.float32)


def upscale(source: str) -> bytes:
    """All weights in the order of the layers, as engine/upscale/src/lib.rs reads them."""
    data = Checkpoint(zipfile.ZipFile(source)).load()
    data = data.get("params_ema", data.get("params", data))
    names = [f"body.{layer}.{kind}" for layer in range(len(data)) for kind in ("weight", "bias")]
    return b"".join(data[name].astype("<f2").tobytes() for name in names if name in data)


if __name__ == "__main__":
    network, checkpoint, folder = sys.argv[1], sys.argv[2], pathlib.Path(sys.argv[3])
    (folder / "cutout-1").mkdir(parents=True, exist_ok=True)
    data = cutout(network)
    for part in range(0, len(data), PART):
        (folder / f"cutout-1/{part // PART}.bin").write_bytes(data[part : part + PART])
    (folder / "upscale-1.bin").write_bytes(upscale(checkpoint))
