import sys, numpy as np, onnxruntime as ort
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB'); W0, H0 = im.size
sess = ort.InferenceSession('depth/model/model.onnx', providers=['CPUExecutionProvider'])
def run(w, h):
    x = np.asarray(im.resize((w, h), Image.BICUBIC), dtype=np.float32) / 255.
    x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    x = x.transpose(2, 0, 1)[None].astype(np.float32)
    d = sess.run(None, {sess.get_inputs()[0].name: x})[0][0]
    return np.asarray(Image.fromarray(d.astype(np.float32), mode='F').resize((W0, H0), Image.BICUBIC))
d = run(14 * 74, 14 * 42) * .6 + run(14 * 37, 14 * 21) * .4
d = (d - d.min()) / (d.max() - d.min())
np.save(out + '.npy', d.astype(np.float32))
Image.fromarray((d * 255).astype(np.uint8)).save(out + '.png')
print(W0, H0, d.shape)
