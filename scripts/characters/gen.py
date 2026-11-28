#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""方向 C 火柴人 · 渲染 18 张角色卡 + 总览拼版"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig import *
from chars import CHARS

# 输出路径：默认写入仓库内设计资产目录，可用环境变量覆盖（便于验证性重渲染）
REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
OUT_DIR = os.environ.get("NMTI_CHAR_OUT", os.path.join(REPO_ROOT, ".trae/documents/assets/characters"))
SHEET = os.environ.get("NMTI_CHAR_SHEET", os.path.join(REPO_ROOT, ".trae/documents/assets/direction-samples/overview-18.svg"))


def txt(x, y, s, size, fill, weight=400, font=FONT_CN, anchor="start", ls=0):
    return ('<text x="%s" y="%s" font-family="%s" font-size="%s" font-weight="%s" '
            'fill="%s" text-anchor="%s" letter-spacing="%s">%s</text>'
            % (n(x), n(y), font, n(size), weight, fill, anchor, n(ls), s))


def figure_group(c):
    J = compute(c['pose'])
    tx, ty = TX + c.get('tx', 0), TY + c.get('ty', 0)
    g = ['<path d="M-10,300 H270" stroke="%s" stroke-width="2.5" opacity="0.14"/>' % INK]
    if c.get('ghost'):
        gx, gy = c['ghost']
        g.append('<g transform="translate(%s,%s)" opacity="0.14">%s</g>' % (n(gx), n(gy), body_svg(J)))
    if c.get('trail'):
        f_, ang, specs = c['trail']
        g.append(trail(f_, ang, specs))
    g.append(body_svg(J, op=c.get('opacity')))
    for fn in c['props']:
        g.append(fn(J))
    return '<g transform="translate(%s,%s) scale(%s)">%s</g>' % (n(tx), n(ty), n(S), ''.join(g))


def card_inner(c):
    cid = "clip-" + c['code']
    p = ['<rect width="1024" height="1024" fill="%s"/>' % PAPER]
    p.append('<defs><clipPath id="%s"><rect x="30" y="30" width="964" height="964"/></clipPath></defs>' % cid)
    if c.get('special'):
        p.append('<rect x="26" y="26" width="972" height="972" fill="none" stroke="%s" stroke-width="7"/>' % INK)
        p.append('<rect x="42" y="42" width="940" height="940" fill="none" stroke="%s" '
                 'stroke-width="2.5" stroke-dasharray="12 9"/>' % HOT)
    else:
        p.append('<rect x="30" y="30" width="964" height="964" fill="none" stroke="%s" stroke-width="3"/>' % INK)
    p.append(txt(64, 112, "%s · %s" % (c['code'], c['alias']), 56, INK, 800, FONT_MONO))
    p.append(txt(64, 158, c['nick'], 30, "#3A3A3A", 700))
    p.append(txt(64, 194, c['role'], 20, "#6B6B6B", 400, FONT_MONO, ls=1))
    p.append('<rect x="872" y="64" width="64" height="64" fill="%s" stroke="%s" stroke-width="3"/>' % (c['accent'], INK))
    p.append(txt(872, 152, "ACCENT", 15, "#6B6B6B", 400, FONT_MONO, ls=1.5))
    if c.get('special'):
        p.append(txt(960, 190, "特殊型 SPECIAL", 16, HOT, 700, FONT_CN, anchor="end"))
    p.append('<path d="M64,918 H960" stroke="%s" stroke-width="2" opacity="0.18"/>' % INK)
    p.append(txt(64, 962, c['note'], 24, "#3A3A3A", 400))
    p.append('<g clip-path="url(#%s)">%s</g>' % (cid, figure_group(c)))
    return ''.join(p)


def write_cards():
    os.makedirs(OUT_DIR, exist_ok=True)
    paths = []
    for c in CHARS:
        body = card_inner(c)
        svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">'
               '%s</svg>' % body)
        path = os.path.join(OUT_DIR, "type-%s-%s.svg" % (c['code'], c['alias']))
        with open(path, "w", encoding="utf-8") as f:
            f.write(svg)
        paths.append(path)
    return paths


def write_sheet():
    cell, gap, top = 336.0, 14.0, 148.0
    cols = 6
    sc = cell / 1024.0
    rows = (len(CHARS) + cols - 1) // cols
    W = H = 2160.0                      # 方形画布，保证 1:1 渲染
    p = ['<rect width="%s" height="%s" fill="%s"/>' % (n(W), n(H), PAPER)]
    p.append(txt(28, 66, "NMTI 18 型人格角色 · 方向 C 火柴人动态线稿", 40, INK, 800))
    p.append(txt(28, 104, "STICK-FIGURE MOTION · 18 CARDS · UNIFIED RIG · ONE ACCENT PER CHARACTER", 17, "#6B6B6B", 400, FONT_MONO))
    for i, c in enumerate(CHARS):
        r, col = divmod(i, cols)
        x = 28 + col * (cell + gap)
        y = top + r * (cell + gap)
        p.append('<g transform="translate(%s,%s) scale(%s)">%s</g>' % (n(x), n(y), n(sc), card_inner(c)))
    with open(SHEET, "w", encoding="utf-8") as f:
        f.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %s %s" width="%s" height="%s">%s</svg>'
                % (n(W), n(H), n(W), n(H), ''.join(p)))
    return SHEET


if __name__ == "__main__":
    ps = write_cards()
    print("cards:", len(ps))
    print("sheet:", write_sheet())
