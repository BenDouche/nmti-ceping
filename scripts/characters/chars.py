#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""方向 C 火柴人 · 18 型角色定义表"""
from rig import HOT, ALERT, WARN, CATTLE
import props_a as A
import props_b as B

# 每个角色：code / alias / nick / role / accent / note
#   pose：hip, sc, head_ang, sh_off, handL, handR, footL, footR
#   props：道具函数列表（唯一亮色在其中）
#   trail：(focus, 运动方向角, [(垂直偏移, 起点后退, 长度, 不透明度)...])
#   ghost：速度残留偏移；tx/ty：定位微调；opacity：整体透明度

CHARS = [
 dict(code="GHDP", alias="BOSS", nick="卷王指挥官", role="推进者 PUSHER", accent=HOT, tx=6,
      note="举拳下令 · 另手前指 · 亮热红",
      pose=dict(hip=(112,196), sc=(112,104), head_ang=-90, sh_off=20,
                handL=(78,10), handR=(228,88), footL=(84,292), footR=(142,292)),
      props=[A.p_flag, A.p_point_burst],
      trail=((96,30), 0, [(-24, 0, 30, 0.85), (6, 14, 26, 0.6), (34, 4, 22, 0.45)]),
      ghost=(-14, 4)),

 dict(code="GHDF", alias="RUSH", nick="冲锋型显眼包", role="推进者 PUSHER", accent=ALERT, tx=-40,
      note="极限前倾 · 全速冲刺 · 亮警示橙",
      pose=dict(hip=(110,196), sc=(158.8,118), head_ang=-52, sh_off=9,
                handL=(66,150), handR=(246,60), footL=(34,252), footR=(140,294)),
      props=[A.p_rush],
      trail=((120,120), 0, [(-56, 24, 42, 0.85), (-16, 32, 36, 0.62), (24, 24, 30, 0.45)]),
      ghost=(-26, 6)),

 dict(code="GHSP", alias="MUM", nick="暖心卷王", role="黏合剂 GLUE", accent=ALERT,
      note="双手前伸托住 · 重心前移 · 亮警示橙",
      pose=dict(hip=(112,196), sc=(114,104), head_ang=-90, sh_off=20,
                handL=(182,150), handR=(200,172), footL=(86,290), footR=(142,290)),
      props=[A.p_cup_receive],
      trail=((150,120), -50, [(-30, 0, 28, 0.7), (12, 10, 24, 0.5)]),
      ghost=(-10, 3)),

 dict(code="GHSF", alias="VIBE", nick="气氛组劳模", role="吉祥物 MASCOT", accent=WARN,
      note="腾空跃起 · 举球撒花 · 亮高危黄",
      pose=dict(hip=(112,168), sc=(112,76), head_ang=-90, sh_off=20,
                handL=(36,26), handR=(198,10), footL=(62,232), footR=(160,238)),
      props=[A.p_balloon],
      trail=((104,236), 112, [(-30, 6, 34, 0.6), (16, 12, 28, 0.4)]),
      ghost=(-18, 22)),

 dict(code="GLDP", alias="BEAST", nick="静音牛马", role="守夜人 WATCHER", accent=CATTLE,
      note="肩扛纸箱 · 低头稳步 · 亮牛棕",
      pose=dict(hip=(112,196), sc=(108,106), head_ang=-84, sh_off=20,
                handL=(56,196), handR=(166,60), footL=(84,294), footR=(142,292)),
      props=[A.p_box_shoulder],
      trail=((70,150), 0, [(-30, 8, 22, 0.5), (10, 0, 18, 0.35)]),
      ghost=(-8, 2)),

 dict(code="GLDF", alias="FIRE", nick="野生救火队", role="清道夫 CLEANER", accent=HOT,
      note="提灭火器前冲 · 逆风喷射 · 亮热红",
      pose=dict(hip=(106,198), sc=(162.6,125.5), head_ang=-46, sh_off=20,
                handL=(196,176), handR=(216,164), footL=(34,252), footR=(146,290)),
      props=[A.p_extinguisher],
      trail=((140,150), 0, [(-42, 30, 42, 0.85), (-6, 36, 34, 0.6), (30, 28, 26, 0.42)]),
      ghost=(-24, 6)),

 dict(code="GLSP", alias="GHOST", nick="隐形奉献者", role="守夜人 WATCHER", accent=CATTLE,
      note="抱文件低姿态侧身让路 · 整体降透明 · 亮牛棕", opacity=0.62,
      pose=dict(hip=(112,196), sc=(106,124), head_ang=-70, sh_off=20,
                handL=(146,152), handR=(152,170), footL=(84,294), footR=(140,292)),
      props=[A.p_files_hug],
      trail=((170,170), 150, [(-26, 0, 24, 0.5), (12, 8, 20, 0.35)]),
      ghost=(10, 2)),

 dict(code="GLSF", alias="TAKE", nick="默默接盘侠", role="清道夫 CLEANER", accent=CATTLE,
      note="双手接住下坠箱子 · 屈膝卸力 · 亮牛棕",
      pose=dict(hip=(112,212), sc=(112,120), head_ang=-90, sh_off=20,
                handL=(58,52), handR=(166,52), footL=(72,296), footR=(152,296)),
      props=[A.p_box_fall],
      ghost=(0, 16)),

 dict(code="CHDP", alias="RULE", nick="流程警察", role="军师 STRATEGIST", accent=WARN,
      note="举夹板圈点 · 另一手直指 · 亮高危黄",
      pose=dict(hip=(112,196), sc=(112,104), head_ang=-90, sh_off=20,
                handL=(168,116), handR=(152,142), footL=(86,294), footR=(140,294)),
      props=[B.p_clipboard],
      trail=((150,120), 90, [(-26, 0, 22, 0.5), (10, 6, 18, 0.35)]),
      ghost=(-8, 2)),

 dict(code="CHDF", alias="LOUD", nick="反内卷喇叭", role="军师 STRATEGIST", accent=ALERT,
      note="双手举喇叭 · 大声喊话 · 亮警示橙",
      pose=dict(hip=(112,196), sc=(112,104), head_ang=-88, sh_off=20,
                handL=(120,84), handR=(170,68), footL=(90,294), footR=(136,294)),
      props=[B.p_megaphone],
      trail=((150,90), 0, [(-24, 0, 24, 0.55), (10, 8, 20, 0.38)]),
      ghost=(-10, 2)),

 dict(code="CHSP", alias="FISH", nick="摸鱼规划师", role="吉祥物 MASCOT", accent=WARN,
      note="翘腿半躺 · 举手机刷屏 · 亮高危黄",
      pose=dict(hip=(86,244), sc=(128,178), head_ang=-58, sh_off=20,
                handL=(72,178), handR=(200,150), footL=(186,254), footR=(184,220)),
      props=[B.p_phone],
      trail=((60,258), 180, [(-22, 0, 20, 0.4), (10, 8, 16, 0.28)]),
      ghost=(6, 8)),

 dict(code="CHSF", alias="CHAT", nick="社交摸鱼精", role="黏合剂 GLUE", accent=WARN,
      note="勾肩搭背 · 另一手递咖啡 · 亮高危黄",
      pose=dict(hip=(112,196), sc=(112,104), head_ang=-90, sh_off=20,
                handL=(22,92), handR=(208,132), footL=(84,294), footR=(146,294)),
      props=[B.p_pat, B.p_coffee],
      trail=((60,110), 180, [(-22, 0, 22, 0.5), (10, 8, 18, 0.35)]),
      ghost=(-8, 2)),

 dict(code="CLDP", alias="CALM", nick="淡人打工机", role="守夜人 WATCHER", accent=CATTLE,
      note="双手端平托盘 · 匀速稳步 · 亮牛棕",
      pose=dict(hip=(112,196), sc=(112,104), head_ang=-90, sh_off=20,
                handL=(150,150), handR=(194,148), footL=(84,292), footR=(142,292)),
      props=[B.p_tray],
      trail=((90,150), 0, [(-28, 6, 20, 0.45), (10, 0, 16, 0.3)]),
      ghost=(-8, 2)),

 dict(code="CLDF", alias="NOD", nick="已读乱回侠", role="清道夫 CLEANER", accent=CATTLE,
      note="低头按手机 · 另一手竖大拇指 · 亮牛棕",
      pose=dict(hip=(112,196), sc=(112,106), head_ang=-78, sh_off=20,
                handL=(148,148), handR=(206,116), footL=(86,294), footR=(140,294)),
      props=[B.p_phone_cattle, B.p_thumb],
      trail=((160,150), 90, [(-24, 0, 20, 0.4), (10, 6, 16, 0.28)]),
      ghost=(-8, 2)),

 dict(code="CLSP", alias="SAFE", nick="低耗生存者", role="黏合剂 GLUE", accent=WARN,
      note="蹲缩抱膝 · 躲在挡板后 · 亮高危黄",
      pose=dict(hip=(124,246), sc=(104,178), head_ang=-96, sh_off=20,
                handL=(88,240), handR=(152,238), footL=(74,294), footR=(156,292)),
      props=[B.p_shield],
      trail=((186,250), 150, [(-20, 0, 18, 0.35), (8, 6, 14, 0.24)]),
      ghost=(6, 6)),

 dict(code="CLSF", alias="OFFL", nick="精神离职大师", role="吉祥物 MASCOT", accent=CATTLE,
      note="上身后仰漂浮 · 灵魂重影向上 · 亮牛棕",
      pose=dict(hip=(132,226), sc=(102,142), head_ang=-104, sh_off=20,
                handL=(54,186), handR=(154,190), footL=(108,288), footR=(178,268)),
      props=[B.p_soul],
      ghost=(10, 6)),

 dict(code="HUHU", alias="HUHU", nick="糊弄学博士", role="吉祥物 MASCOT", accent=HOT,
      special=True, note="随手甩出纸飞机 · 敷衍离场 · 亮热红",
      pose=dict(hip=(112,196), sc=(112,104), head_ang=-92, sh_off=20,
                handL=(56,168), handR=(200,80), footL=(86,294), footR=(140,294)),
      props=[B.p_plane],
      trail=((180,120), -18, [(-22, 0, 22, 0.5), (10, 8, 18, 0.35)]),
      ghost=(-10, 3)),

 dict(code="NUMA", alias="NUMA", nick="天选牛马", role="守夜人 WATCHER", accent=HOT,
      special=True, note="独自扛超大文件堆 · 头顶吊灯 · 亮热红",
      pose=dict(hip=(112,200), sc=(112,110), head_ang=-90, sh_off=20,
                handL=(74,18), handR=(150,18), footL=(86,296), footR=(140,296)),
      props=[B.p_filetower],
      ghost=(-6, 8)),
]
