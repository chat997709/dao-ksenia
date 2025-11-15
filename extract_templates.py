import re, html, json
text = open('index.html', encoding='utf-8').read()
pattern = re.compile(r'<template data-retreat-template="(?P<id>[^"]+)">(?P<body>.*?)</template>', re.S)
blocks = pattern.findall(text)
data = {}
for id_, body in blocks:
    detail = {}
    text_block = re.search(r'<div class="retreat-modal__text">(.*?)</div>', body, re.S)
    if text_block:
        paras = re.findall(r'<p>(.*?)</p>', text_block.group(1), re.S)
        detail['description'] = [html.unescape(p.strip()) for p in paras if p.strip()]
    includes_block = re.search(r'<div class="retreat-modal__includes">(.*?)</div>', body, re.S)
    if includes_block:
        heading = re.search(r'<h4>(.*?)</h4>', includes_block.group(1), re.S)
        detail['includesHeading'] = html.unescape(heading.group(1).strip()) if heading else ''
        items = re.findall(r'<li>(.*?)</li>', includes_block.group(1), re.S)
        detail['includes'] = [html.unescape(item.strip()) for item in items if item.strip()]
    meta_block = re.search(r'<dl class="retreat-modal__meta">(.*?)</dl>', body, re.S)
    metas = []
    if meta_block:
        items = re.findall(r'<div class="retreat-modal__meta-item">(.*?)</div>', meta_block.group(1), re.S)
        for item_html in items:
            dt = re.search(r'<dt>(.*?)</dt>', item_html, re.S)
            dd = re.search(r'<dd>(.*?)</dd>', item_html, re.S)
            if dt and dd:
                metas.append({
                    'label': html.unescape(dt.group(1).strip()),
                    'value': html.unescape(dd.group(1).strip())
                })
    detail['meta'] = metas
    data[id_] = detail
with open('retreat_details.json', 'w', encoding='utf-8') as f:
    f.write(json.dumps(data, ensure_ascii=True, indent=2))
