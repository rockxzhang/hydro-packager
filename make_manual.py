# -*- coding: utf-8 -*-
"""Generate a Chinese PDF user manual for the Hydro题包打包器 app."""
import os
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib.enums import TA_LEFT
from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer, Table,
                                TableStyle, HRFlowable)
from reportlab.lib import colors

# Register CJK fonts
FONT = 'MSYH'
pdfmetrics.registerFont(TTFont('MSYH', 'C:/Windows/Fonts/msyh.ttc', subfontIndex=0))
pdfmetrics.registerFont(TTFont('MSYH_BD', 'C:/Windows/Fonts/msyhbd.ttc', subfontIndex=0)) if os.path.exists('C:/Windows/Fonts/msyhbd.ttc') else None
try:
    pdfmetrics.registerFont(TTFont('MSYH_BD', 'C:/Windows/Fonts/msyhbd.ttc', subfontIndex=0))
except Exception:
    pass

# 软件版本（与安装包同名：Hydro题包打包器-<版本>.pdf）
VER = os.environ.get('APP_VERSION') or 'V1.0.1000'
OUT = (os.environ.get('MANUAL_OUT')
       or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dist',
                       'Hydro题包打包器-%s.pdf' % VER))

H = ParagraphStyle('H', fontName='MSYH_BD', fontSize=16, leading=22, textColor=colors.HexColor('#1a2233'), spaceAfter=6)
H2 = ParagraphStyle('H2', fontName='MSYH_BD', fontSize=13, leading=18, textColor=colors.HexColor('#4f8cff'), spaceBefore=14, spaceAfter=4)
B = ParagraphStyle('B', fontName='MSYH', fontSize=10.5, leading=16, alignment=TA_LEFT)
LI = ParagraphStyle('LI', fontName='MSYH', fontSize=10.5, leading=16, leftIndent=12, spaceAfter=3)
CODE = ParagraphStyle('CODE', fontName='MSYH', fontSize=9.5, leading=14, textColor=colors.HexColor('#0e1526'),
                      backColor=colors.HexColor('#f2f4f8'), borderPadding=6, spaceAfter=6, leftIndent=6)
TITLE = ParagraphStyle('TITLE', fontName='MSYH_BD', fontSize=22, leading=28, alignment=1, textColor=colors.HexColor('#1a2233'), spaceAfter=4)
SUB = ParagraphStyle('SUB', fontName='MSYH', fontSize=11, leading=15, alignment=1, textColor=colors.HexColor('#6b788f'), spaceAfter=16)

def P(t, s=B): return Paragraph(t, s)

def make_table(data, widths=None):
    t = Table(data, colWidths=widths or [4*cm, 11*cm], hAlign='LEFT')
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#e8eefc')),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#c8d2e4')),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('FONTNAME', (0, 0), (-1, -1), 'MSYH'),
        ('FONTSIZE', (0, 0), (-1, -1), 9.5),
        ('LEFTPADDING', (0, 0), (-1, -1), 6), ('RIGHTPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 4), ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
    ]))
    return t

def build():
    doc = SimpleDocTemplate(OUT, pagesize=A4, leftMargin=2.2*cm, rightMargin=2.2*cm,
                            topMargin=2.0*cm, bottomMargin=2.0*cm,
                            title='Hydro题包打包器 使用说明', author='Hydro')
    st = []
    st.append(P('Hydro 题包打包器', TITLE))
    st.append(P('使用说明 · 版本 %s · 把题目文件打包成可导入 Hydro 的题包' % VER, SUB))
    st.append(HRFlowable(width='100%', thickness=1.2, color=colors.HexColor('#4f8cff'), spaceAfter=10))

    st.append(P('一、软件简介', H2))
    st.append(P('本软件是 Windows 桌面应用，根据你上传的题目文件（图片 / PDF / Word / Markdown），'
                '自动生成一份可导入 <b>Hydro</b> 的题包并打包成 zip。整个过程无需手动编写 yaml 或测试数据。', B))
    st.append(make_table([
        ['功能项', '说明'],
        ['owner 编号', '只需填写起始编号（默认 1000），应用对每题自动递增'],
        ['保存位置', '可更改本地目录，应用自动在其下建立 bank/ 文件夹'],
        ['tag 标签', '默认 1 个输入框，点“+”可添加多个'],
        ['生成测试点', '10 或 50 二选一'],
        ['软件版本', '软件自身的版本（%s），每次打包动作 +1，显示在软件顶部' % VER],
        ['上传文件', '图片 / PDF / Word / Markdown'],
        ['模型分析', '已内置模型与密钥（Endpoint/Model/API Key 固定），用户无需配置'],
        ['g++ 校验', '内置 mingw g++ 编译参考程序并逐用例校验'],
        ['打包记录', '每次成功打包增量记录 owner/题目/tag，本地持久化'],
        ['Hydro 上传', '提供题包所在文件夹路径，可一键打开'],
    ], [3.6*cm, 11.4*cm]))
    st.append(Spacer(1, 8))

    st.append(P('二、安装', H2))
    st.append(P('双击安装程序 <b>Hydro题包打包器-%s.exe</b>，按向导安装。安装过程中会<b>自动静默安装 Node.js 18+ 与 npm</b>（软件已内嵌），无需你预装。安装完成后，桌面与开始菜单会出现“Hydro题包打包器”快捷方式。' % VER, B))

    st.append(P('三、无需配置模型', H2))
    st.append(P('本软件已内置分析模型与密钥：<b>Endpoint = https://api.deepseek.com/v1/chat/completions</b>，'
                '<b>Model = deepseek-v4-flash-vision-exp</b>，密钥已由制作者预设。'
                '你<b>无需</b>填写任何模型接口，直接上传题目即可，应用自动调用模型“看懂题意并生成参考 C++ 与测试数据”。', B))

    st.append(P('四、打包步骤', H2))
    steps = [
        '双击打开“Hydro题包打包器”。',
        '在“① 基础配置”：填 owner 起始编号；点“选择目录”选保存位置（应用自动建 bank/）；在 tag 输入框加标签（可点“+”添加多个）；选“生成测试点”10 或 50。',
        '（模型已内置，无需配置。）',
        '在“② 上传题目文件”：点“选择文件”选一个或多个题目文件（图片/PDF/Word/MD）。',
        '点“开始打包”。界面会显示运行日志：读取 → 模型分析 → 生成题包 → g++ 校验 → 打包。',
        '完成后，底部“打包记录”会显示每条 owner/题目/tag；题包文件夹在“保存位置/bank/<owner>/”，并生成对应的 zip。',
        '点日志给出的题包文件夹路径，即可进到 Hydro 上传文件所在文件夹。',
    ]
    for i, s in enumerate([x for x in steps if x != '（模型已内置，无需配置。）'], 1):
        st.append(P('STEP %d　%s' % (i, s), LI))

    st.append(P('五、生成结果（题包结构）', H2))
    st.append(P('每次成功打包会在 <b>保存位置/bank/&lt;owner&gt;/</b> 下生成：', B))
    st.append(P('・problem.yaml　　题目元数据（owner / title / tag / nSubmit:0 / nAccept:0）', LI))
    st.append(P('・problem_zh.md　　题目内容（Markdown）', LI))
    st.append(P('・std/std.cpp　　 参考 C++ 解法', LI))
    st.append(P('・testdata/config.yaml　时限/内存', LI))
    st.append(P('・testdata/1..N.in + 1..N.out　生成的测试点（10 或 50 个）', LI))
    st.append(P('同时在该目录下生成 <b>题目名_&lt;owner&gt;.zip</b>，即为可导入 Hydro 的上传文件。'
                '软件顶部会显示<b>软件版本</b>（%s，软件自身版本，每次打包动作 +1；'
                '题目与记录<b>不含</b>版本号）。底部“打包记录”每条包含 owner / 题目 / tag。' % VER, B))

    st.append(P('六、常见问题', H2))
    qa = [
        ['提示无模型配置', '模型与密钥已内置，用户无需配置；如需更换，由制作者修改 config.js 后重新打包。'],
        ['图片识别不准', '图片会直接发给（视觉）模型；PDF/Word/MD 只提取文本。尽量用清晰的题干截图。'],
        ['生成测试点不满 10/50', '取决于模型返回；建议重新打包或让模型严格按要求生成。'],
        ['g++ 校验失败', '参考程序与生成的用例可能不一致；检查模型生成质量或重新打包。'],
        ['安装后 Node 未生效', '安装器会自动装 Node；如异常，可手动安装 Node 18+。'],
    ]
    st.append(make_table(qa, [5*cm, 10*cm]))

    st.append(Spacer(1, 10))
    st.append(P('提示：软件已将 mingw g++ 内置，无需你安装任何编译器。', B))

    doc.build(st)
    print('wrote', OUT)

if __name__ == '__main__':
    build()
