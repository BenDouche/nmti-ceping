#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""方向 C 火柴人 · 骨骼与绘图核心"""
import math

INK = "#0B0B0B"; PAPER = "#F4F1E8"; GRAY = "#9B9B9B"
WARN = "#F5E60A"; ALERT = "#FF5C00"; HOT = "#E4002B"; CATTLE = "#6B4B2A"

UA, FA = 56.6, 47.5          # 上臂 / 前臂
TH, SH = 57.3, 45.1          # 大腿 / 小腿
HEAD_GAP, HEAD_R = 54.0, 32.0
SW = 9.0
S = 2.30
TX, TY = 254.4, 219.2

FONT_CN = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
FONT_MONO = "JetBrains Mono, Menlo, monospace"


def n(v):
    s = "%.1f" % float(v)
    return s[:-2] if s.endswith(".0") else s


def pol(p, ang, L):
    a = math.radians(ang)
    return (p[0] + L * math.cos(a), p[1] + L * math.sin(a))


def ik2(root, target, l1, l2, bend):
    dx, dy = target[0] - root[0], target[1] - root[1]
    dist = math.hypot(dx, dy)
    dist = max(abs(l1 - l2) + 0.01, min(dist, l1 + l2 - 0.001))
    base = math.atan2(dy, dx)
    c = (dist * dist + l1 * l1 - l2 * l2) / (2 * dist * l1)
    c = max(-1.0, min(1.0, c))
    a1 = base + bend * math.acos(c)
    j = (root[0] + l1 * math.cos(a1), root[1] + l1 * math.sin(a1))
    a2 = math.atan2(target[1] - j[1], target[0] - j[0])
    end = (j[0] + l2 * math.cos(a2), j[1] + l2 * math.sin(a2))
    return j, end


def compute(P):
    hip, sc = P['hip'], P['sc']
    torso = math.degrees(math.atan2(sc[1] - hip[1], sc[0] - hip[0]))
    off = P.get('sh_off', 20)
    shR = pol(sc, torso + 90, off)
    shL = pol(sc, torso - 90, off)
    head = pol(sc, P.get('head_ang', torso), HEAD_GAP)
    elbL, handL = ik2(shL, P['handL'], UA, FA, +1)
    elbR, handR = ik2(shR, P['handR'], UA, FA, -1)
    kneeL, footL = ik2(hip, P['footL'], TH, SH, +1)
    kneeR, footR = ik2(hip, P['footR'], TH, SH, -1)
    return dict(hip=hip, sc=sc, torso=torso, shL=shL, shR=shR, head=head,
                elbL=elbL, elbR=elbR, handL=handL, handR=handR,
                kneeL=kneeL, kneeR=kneeR, footL=footL, footR=footR)


def body_svg(J, op=None, fill_head=PAPER):
    o = ' opacity="%s"' % op if op is not None else ''
    hx, hy = J['head']
    nang = math.degrees(math.atan2(J['sc'][1] - hy, J['sc'][0] - hx))
    ns = pol(J['head'], nang, HEAD_R)
    p = lambda a, b: "M%s,%s L%s,%s" % (n(a[0]), n(a[1]), n(b[0]), n(b[1]))
    p3 = lambda a, b, c: "M%s,%s L%s,%s L%s,%s" % (n(a[0]), n(a[1]), n(b[0]), n(b[1]), n(c[0]), n(c[1]))
    return ('<g%s stroke="%s" stroke-width="%s" stroke-linecap="round" '
            'stroke-linejoin="round" fill="none">'
            '<circle cx="%s" cy="%s" r="%s" fill="%s"/>'
            '<path d="%s"/><path d="%s"/>'
            '<path d="%s"/><path d="%s"/>'
            '<path d="%s"/><path d="%s"/></g>'
            % (o, INK, SW, n(hx), n(hy), HEAD_R, fill_head,
               p(ns, J['sc']), p(J['hip'], J['sc']),
               p3(J['shL'], J['elbL'], J['handL']), p3(J['shR'], J['elbR'], J['handR']),
               p3(J['hip'], J['kneeL'], J['footL']), p3(J['hip'], J['kneeR'], J['footR'])))


def trail(focus, ang, specs, sw=5.5):
    out = []
    for perp, back, L, op in specs:
        a = pol(focus, ang + 90, perp)
        b = pol(a, ang, -back)
        c = pol(b, ang, -L)
        out.append('<path d="M%s,%s L%s,%s" stroke="%s" stroke-width="%s" '
                   'stroke-linecap="round" fill="none" opacity="%s"/>'
                   % (n(b[0]), n(b[1]), n(c[0]), n(c[1]), INK, sw, op))
    return ''.join(out)


def radial(c, ang, specs, sw=5.0, color=INK):
    out = []
    for d_ang, r0, r1, op in specs:
        a = pol(c, ang + d_ang, r0)
        b = pol(c, ang + d_ang, r1)
        out.append('<path d="M%s,%s L%s,%s" stroke="%s" stroke-width="%s" '
                   'stroke-linecap="round" fill="none" opacity="%s"/>'
                   % (n(a[0]), n(a[1]), n(b[0]), n(b[1]), color, sw, op))
    return ''.join(out)


def boxf(cx, cy, w, h, rot, fill, sw=6.0, rx=3, inner=''):
    return ('<g transform="translate(%s,%s) rotate(%s)">'
            '<rect x="%s" y="%s" width="%s" height="%s" rx="%s" fill="%s" '
            'stroke="%s" stroke-width="%s"/>%s</g>'
            % (n(cx), n(cy), n(rot), n(-w / 2), n(-h / 2), n(w), n(h), rx,
               fill, INK, n(sw), inner))


def polyf(pts, fill, sw=6.0):
    d = "M" + " L".join("%s,%s" % (n(x), n(y)) for x, y in pts) + " Z"
    return '<path d="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linejoin="round"/>' % (d, fill, INK, n(sw))
