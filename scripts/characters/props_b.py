#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""方向 C 火柴人 · 道具绘制（下）"""
from rig import *


def p_clipboard(J):
    """夹板圈点（黄）· RULE 流程警察"""
    h = J['handL']
    c = pol(h, 0, 22)
    inner = ('<path d="M%s,%s H%s M%s,%s H%s M%s,%s H%s" stroke="%s" stroke-width="4" opacity="0.85"/>'
             '<circle cx="%s" cy="%s" r="12" fill="none" stroke="%s" stroke-width="4"/>'
             % (n(c[0] - 17), n(c[1] - 20), n(c[0] + 17), n(c[0] - 17), n(c[1] - 4), n(c[0] + 10),
                n(c[0] - 17), n(c[1] + 12), n(c[0] + 17), PAPER, n(c[0] + 2), n(c[1] - 4), INK))
    clip = ('<path d="M%s,%s H%s" stroke="%s" stroke-width="9" stroke-linecap="round"/>'
            % (n(c[0] - 11), n(c[1] - 36), n(c[0] + 11), INK))
    return boxf(c[0], c[1], 60, 78, -6, WARN, sw=6, rx=4, inner=inner) + clip


def p_megaphone(J):
    """扩音喇叭（橙）· LOUD 大声喊"""
    h = J['handR']
    c = pol(h, 0, 12)
    cone = polyf([(c[0] - 4, c[1] - 13), (c[0] + 52, c[1] - 34),
                  (c[0] + 52, c[1] + 30), (c[0] - 4, c[1] + 13)], ALERT)
    handle = ('<path d="M%s,%s H%s" stroke="%s" stroke-width="10" stroke-linecap="round"/>'
              % (n(c[0] - 16), n(c[1]), n(c[0] - 2), INK))
    waves = ''
    for deg, rr, op in ((-40, 30, 0.8), (-40, 48, 0.45), (40, 30, 0.6), (40, 48, 0.32)):
        a = pol((c[0] + 56, c[1] - 2), deg, 14)
        b = pol((c[0] + 56, c[1] - 2), deg, 14 + rr)
        waves += ('<path d="M%s,%s L%s,%s" stroke="%s" stroke-width="6" '
                  'stroke-linecap="round" opacity="%s" fill="none"/>'
                  % (n(a[0]), n(a[1]), n(b[0]), n(b[1]), INK, op))
    return handle + cone + waves


def p_phone(J):
    """手机（黄）· FISH 摸鱼"""
    h = J['handR']
    c = pol(h, -60, 20)
    inner = '<rect x="%s" y="%s" width="22" height="36" rx="2" fill="%s" opacity="0.7"/>' % (n(c[0] - 11), n(c[1] - 18), INK)
    return boxf(c[0], c[1], 28, 48, -22, WARN, sw=5, rx=5, inner=inner)


def p_phone_cattle(J):
    """手机（棕）· NOD 低头按手机"""
    h = J['handL']
    c = pol(h, 0, 16)
    inner = '<rect x="%s" y="%s" width="20" height="32" rx="2" fill="%s" opacity="0.7"/>' % (n(c[0] - 10), n(c[1] - 16), INK)
    return boxf(c[0], c[1], 26, 44, -18, CATTLE, sw=5, rx=5, inner=inner)


def p_thumb(J):
    """竖大拇指 · NOD"""
    h = J['handR']
    up = pol(h, -80, 22)
    return ('<circle cx="%s" cy="%s" r="12" fill="%s"/>'
            '<path d="M%s,%s L%s,%s" stroke="%s" stroke-width="10" stroke-linecap="round"/>'
            % (n(h[0]), n(h[1]), INK, n(h[0]), n(h[1]), n(up[0]), n(up[1]), INK))


def p_coffee(J):
    """咖啡杯（黄）· CHAT 递咖啡"""
    h = J['handR']
    c = pol(h, 0, 16)
    body = polyf([(c[0] - 15, c[1] - 16), (c[0] + 15, c[1] - 16),
                  (c[0] + 11, c[1] + 20), (c[0] - 11, c[1] + 20)], WARN)
    lid = ('<path d="M%s,%s H%s" stroke="%s" stroke-width="7" stroke-linecap="round"/>'
           % (n(c[0] - 17), n(c[1] - 16), n(c[0] + 17), INK))
    steam = ''
    for dx, op in ((-6, 0.7), (6, 0.5)):
        steam += ('<path d="M%s,%s C%s,%s %s,%s %s,%s" stroke="%s" stroke-width="4" '
                  'fill="none" stroke-linecap="round" opacity="%s"/>'
                  % (n(c[0] + dx), n(c[1] - 24), n(c[0] + dx - 7), n(c[1] - 36),
                     n(c[0] + dx + 7), n(c[1] - 44), n(c[0] + dx), n(c[1] - 56), INK, op))
    return lid + body + steam


def p_pat(J):
    """拍肩动作线 · CHAT"""
    return radial(J['handL'], 0, [(-120, 16, 34, 0.6), (-55, 20, 36, 0.45), (-170, 16, 30, 0.45)], sw=4)


def p_tray(J):
    """托盘（棕）· CALM 端平托盘"""
    h = J['handR']
    c = (h[0] - 6, h[1] + 8)
    tray = boxf(c[0], c[1], 92, 12, 0, CATTLE, sw=5, rx=3)
    cups = ''
    for dx in (-26, 24):
        cups += ('<rect x="%s" y="%s" width="22" height="22" rx="3" fill="%s" '
                 'stroke="%s" stroke-width="5"/>' % (n(c[0] + dx - 11), n(c[1] - 32), PAPER, INK))
    return tray + cups


def p_shield(J):
    """挡板 / 盾（黄）· SAFE 低耗生存"""
    c = (206, 236)
    inner = ('<path d="M%s,%s V%s M%s,%s V%s" stroke="%s" stroke-width="4" opacity="0.35"/>'
             % (n(c[0] - 30), n(c[1] - 36), n(c[1] + 36), n(c[0] + 30), n(c[1] - 36), n(c[1] + 36), INK))
    return boxf(c[0], c[1], 92, 128, 6, WARN, sw=7, rx=6, inner=inner)


def p_soul(J):
    """灵魂重影 + 上升气息 · OFFL"""
    hx, hy = J['head']
    soul = ''
    for i, (dy, op, sc) in enumerate(((96, 0.26, 0.60), (166, 0.15, 0.42))):
        cx, cy = hx - 6 - i * 10, hy - dy
        soul += ('<g opacity="%s" transform="translate(%s,%s) scale(%s) translate(%s,%s)">%s</g>'
                 % (op, n(cx), n(cy), sc, n(-hx), n(-hy), body_svg(J, fill_head="none")))
    rise = ''
    for dx, op, ln in ((-34, 0.45, 84), (34, 0.45, 84), (-6, 0.3, 104)):
        a = (hx + dx, hy - 34)
        b = (hx + dx * 0.6 - 4, hy - 34 - ln)
        rise += ('<path d="M%s,%s L%s,%s" stroke="%s" stroke-width="4" stroke-linecap="round" '
                 'opacity="%s" stroke-dasharray="2 10" fill="none"/>'
                 % (n(a[0]), n(a[1]), n(b[0]), n(b[1]), INK, op))
    return soul + rise


def p_plane(J):
    """纸飞机（红）· HUHU"""
    h = J['handR']
    c = pol(h, -18, 62)
    path = ('<path d="M%s,%s Q%s,%s %s,%s" stroke="%s" stroke-width="4" stroke-dasharray="2 11" '
            'stroke-linecap="round" fill="none" opacity="0.6"/>'
            % (n(h[0]), n(h[1]), n((h[0] + c[0]) / 2), n(h[1] - 46), n(c[0]), n(c[1]), INK))
    plane = polyf([(c[0] + 34, c[1] - 20), (c[0] - 24, c[1] - 2), (c[0] + 6, c[1] + 6)], HOT, sw=5)
    fold = ('<path d="M%s,%s L%s,%s" stroke="%s" stroke-width="4"/>'
            % (n(c[0] - 24), n(c[1] - 2), n(c[0] + 6), n(c[1] + 6), INK))
    return path + plane + fold


def p_filetower(J):
    """超大文件堆 + 头顶吊灯（红）· NUMA"""
    out = ''
    lamp_y = -56
    out += '<path d="M112,-150 V%s" stroke="%s" stroke-width="5"/>' % (n(lamp_y - 24), INK)
    out += polyf([(72, lamp_y), (152, lamp_y), (138, lamp_y - 24), (86, lamp_y - 24)], HOT, sw=5)
    out += ('<ellipse cx="112" cy="%s" rx="13" ry="8" fill="%s" stroke="%s" stroke-width="4"/>'
            % (n(lamp_y + 4), PAPER, INK))
    out += ('<path d="M112,%s L112,40" stroke="%s" stroke-width="2" opacity="0.14" '
            'stroke-dasharray="4 8"/>' % (n(lamp_y + 12), INK))
    for i in range(4):
        top = 2 - i * 13
        w = 96 - i * 5
        shade = PAPER if i % 2 == 0 else "#E7E3D6"
        out += ('<rect x="%s" y="%s" width="%s" height="12" rx="2" fill="%s" '
                'stroke="%s" stroke-width="4"/>' % (n(112 - w / 2), n(top), n(w), shade, INK))
    return out
