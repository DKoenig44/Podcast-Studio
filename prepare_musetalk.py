#!/usr/bin/env python3
"""Prepare exact original face crops and a local MuseTalk v1.5 inference config.
Does not download, run, or upload any model, source image, or audio.
"""
import argparse, base64, io, json, re
from pathlib import Path
from PIL import Image
def main():
    p=argparse.ArgumentParser()
    p.add_argument("--index",type=Path,default=Path("index.html"))
    p.add_argument("--out",type=Path,required=True)
    p.add_argument("--left-audio",type=Path,required=True)
    p.add_argument("--right-audio",type=Path,required=True)
    args=p.parse_args()
    source=args.index.read_text(encoding="utf-8")
    match=re.search(r'src="data:image/webp;base64,([^"]+)"',source)
    if not match: raise SystemExit("Original-WebP nicht gefunden.")
    img=Image.open(io.BytesIO(base64.b64decode(match.group(1)))).convert("RGB")
    if img.size!=(1536,864): raise SystemExit(f"Unerwartete Auflösung {img.size}")
    out=args.out.resolve()
    out.mkdir(parents=True,exist_ok=True)
    cfg={}
    for side,box,audio in [
        ("left",(340,335,560,555),args.left_audio),
        ("right",(1055,313,1275,533),args.right_audio)
    ]:
        audio=audio.resolve()
        if not audio.is_file(): raise SystemExit(f"Audiodatei fehlt: {audio}")
        dest=out/(side+".png")
        img.crop(box).resize((440,440),Image.Resampling.BICUBIC).save(dest)
        cfg[side]={"video_path":str(dest),"audio_path":str(audio)}
    # JSON is a valid YAML 1.2 document; paths remain safely quoted on Windows.
    config=out/"musetalk-input.yaml"
    config.write_text(json.dumps(cfg,indent=2,ensure_ascii=False),encoding="utf-8")
    print("Prepared local files:",config)
    print("Use MuseTalk v1.5 normal inference with this config in an installed GPU environment.")
if __name__=="__main__": main()
