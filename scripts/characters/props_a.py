#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""方向 C 火柴人 · 道具绘制（上）"""
from rig import *


def p_flag(J):
    """令旗（红）· BOSS 举拳下令"""
    h = J['handL']
    top = pol(h, -90, 40)
    fist = '<circle cx="%s" cy="%s" r="11" fill="%s"/>' % (n(h[0]), n(h[1]), INK)
    pole = ('<path d="M%s,%s L%s,%s" stroke="%s" stroke-width="7" '
            'stroke-linecap="round" fill="none"/>' % (n(h[0]), n(h[1]), n(top[0]), n(top[1]), INK))
    flag = polyf([top, (top[0] + 56, top[1] + 12), (top[0] + 8, top[1] + 32)], HOT)
    return fist + pole + flag


def p_point_burst(J):
    """前指冲击星芒 · BOSS"""
    h = J['handR']
    return radial(h, 0, [(-34, 18, 40, 0.7), (0, 20, 44, 0.8), (34, 18, 40, 0.55)])


def p_rush(J):
    """火箭背包（背在躯干上背侧）+ 尾焰 · RUSH 全速冲刺"""
    sc, torso = J['sc'], J['torso']
    back = pol(sc, torso - 90, 26)          # 躯干上背侧 = 前倾时的「背部」
    pack = ('<g transform="translate(%s,%s) rotate(%s)">'
            '<rect x="-15" y="-21" width="30" height="42" rx="8" fill="%s" '
            'stroke="%s" stroke-width="6"/></g>'
            % (n(back[0]), n(back[1]), n(torso), ALERT, INK))
    f0 = pol(back, 176, 12)
    f1 = pol(pol(back, 176, 70), 86, 15)
    f2 = pol(pol(back, 176, 70), 266, 15)
    flame = polyf([f0, f1, f2], ALERT)
    dust = ''
    for dx, op in ((0, 0.5), (-18, 0.34), (-34, 0.2)):
        a = (J['footL'][0] + dx + 6, 290)
        dust += ('<path d="M%s,%s L%s,%s" stroke="%s" stroke-width="4" '
                 'stroke-linecap="round" opacity="%s" fill="none"/>'
                 % (n(a[0]), n(a[1]), n(a[0] - 22), n(a[1] - 5), INK, op))
    return pack + flame + dust


def p_cup_receive(J):
    """保温杯（橙）· MUM 双手托住"""
    a = pol(J['handL'], 0, 14)
    c = (a[0], a[1] - 14)
    body = boxf(c[0], c[1], 30, 44, 0, ALERT, sw=6, rx=6)
    lid = ('<path d="M%s,%s H%s" stroke="%s" stroke-width="7" stroke-linecap="round"/>'
           % (n(c[0] - 13), n(c[1] - 22), n(c[0] + 13), INK))
    hit = radial((c[0], c[1] - 40), -90, [(-42, 14, 32, 0.75), (42, 14, 32, 0.75)], sw=4)
    return body + lid + hit


def p_balloon(J):
    """气球 + 撒花（黄）· VIBE 腾空跃起"""
    h = J['handR']
    knot = pol(h, -90, 12)
    string = ('<path d="M%s,%s L%s,%s" stroke="%s" stroke-width="4" '
              'stroke-linecap="round" fill="none"/>' % (n(h[0]), n(h[1]), n(knot[0]), n(knot[1]), INK))
    bal = ('<ellipse cx="%s" cy="%s" rx="26" ry="32" fill="%s" stroke="%s" stroke-width="6"/>'
           % (n(knot[0] + 2), n(knot[1] - 34), WARN, INK))
    conf = ''
    for cx, cy, r in ((40, 120, 5), (18, 176, 4), (196, 156, 5), (214, 96, 4), (166, 196, 4)):
        conf += ('<rect x="%s" y="%s" width="%s" height="%s" fill="%s" stroke="%s" '
                 'stroke-width="2.5" transform="rotate(20 %s %s)"/>'
                 % (n(cx - r), n(cy - r), n(2 * r), n(2 * r), WARN, INK, n(cx), n(cy)))
    return string + bal + conf


def p_box_shoulder(J):
    """纸箱（棕）· BEAST 肩扛"""
    a = pol(J['handR'], 6, 26)
    c = (a[0], a[1] - 4)
    inner = ('<path d="M%s,%s H%s" stroke="%s" stroke-width="5"/>'
             '<path d="M%s,%s V%s" stroke="%s" stroke-width="5" opacity="0.55"/>'
             % (n(c[0] - 31), n(c[1] - 27), n(c[0] + 31), INK,
                n(c[0]), n(c[1] - 27), n(c[1] + 27), INK))
    return boxf(c[0], c[1], 62, 54, -12, CATTLE, sw=6, rx=4, inner=inner)


def p_extinguisher(J):
    """灭火器 + 喷射（红）· FIRE 前冲"""
    h = J['handR']
    c = (h[0] + 16, h[1] + 6)
    body = boxf(c[0], c[1], 30, 54, 8, HOT, sw=6, rx=7)
    top = ('<path d="M%s,%s V%s" stroke="%s" stroke-width="7" stroke-linecap="round"/>'
           % (n(c[0] - 7), n(c[1] - 27), n(c[1] - 42), INK))
    hose = ('<path d="M%s,%s C%s,%s %s,%s %s,%s" stroke="%s" stroke-width="6" '
            'fill="none" stroke-linecap="round"/>'
            % (n(c[0] + 8), n(c[1] - 30), n(c[0] + 40), n(c[1] - 34), n(c[0] + 34),
               n(c[1] + 6), n(c[0] + 60), n(c[1] - 4), INK))
    spray = ''
    for ang, rr in ((-30, 20), (-8, 26), (14, 20)):
        a = pol((c[0] + 60, c[1] - 4), ang, 14)
        b = pol((c[0] + 60, c[1] - 4), ang, 14 + rr)
        spray += ('<path d="M%s,%s L%s,%s" stroke="%s" stroke-width="5" '
                  'stroke-linecap="round" opacity="0.7" fill="none"/>'
                  % (n(a[0]), n(a[1]), n(b[0]), n(b[1]), INK))
    return body + top + hose + spray


def p_files_hug(J):
    """文件夹堆（棕）· GHOST 抱文件让路"""
    a = pol(J['handL'], 0, 20)
    c = (a[0], a[1] - 6)
    inner = ('<path d="M%s,%s H%s M%s,%s H%s" stroke="%s" stroke-width="4" opacity="0.8"/>'
             % (n(c[0] - 19), n(c[1] - 8), n(c[0] + 19), n(c[0] - 19), n(c[1] + 6), n(c[0] + 19), PAPER))
    return boxf(c[0], c[1], 46, 60, 8, CATTLE, sw=6, rx=3, inner=inner)


def p_box_fall(J):
    """下坠的箱子（棕）· TAKE 接盘"""
    c = (112, 6)
    ghost = '<g opacity="0.16">%s</g>' % boxf(c[0] - 6, c[1] - 48, 60, 52, 4, CATTLE, sw=6, rx=4)
    down = trail((112, 56), 90, [(-34, 0, 26, 0.6), (0, 12, 30, 0.85), (34, 0, 26, 0.6)], sw=5)
    box = boxf(c[0], c[1], 62, 54, 10, CATTLE, sw=6, rx=4)
    hit = radial((c[0], c[1] + 44), 0, [(-150, 18, 42, 0.6), (-30, 18, 42, 0.6)], sw=5)
    return ghost + down + box + hit
