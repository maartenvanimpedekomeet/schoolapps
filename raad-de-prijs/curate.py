import json, re, math

with open('all_products_raw.json') as f:
    all_lists = json.load(f)

TOKEN_RE = re.compile(r'^\d+(?:[.,]\d+)?(?:-\d+(?:[.,]\d+)?)?(?:x\d+(?:[.,]\d+)?)?(?:g|kg|ml|cl|l|st|r|v)$', re.IGNORECASE)

def split_weight(name):
    parts = name.strip().split(' ')
    weight_parts = []
    while parts and TOKEN_RE.match(parts[-1]):
        weight_parts.insert(0, parts.pop())
        if len(weight_parts) >= 3:
            break
    base = ' '.join(parts).strip()
    weight = ' '.join(weight_parts).strip()
    return base, weight

def cap_category(items, cap):
    if len(items) <= cap:
        return items
    items_sorted = sorted(items, key=lambda x: float(x['price']))
    n = len(items_sorted)
    idxs = sorted(set(round(i * (n - 1) / (cap - 1)) for i in range(cap)))
    return [items_sorted[i] for i in idxs]

CAPS = {
    'curated': 999, 'melk': 999, 'toiletpapier': 999,
}
DEFAULT_CAP = 9

final = []
seen_names = set()
seen_imgs = set()
per_cat_count = {}
for cat, items in all_lists.items():
    cap = CAPS.get(cat, DEFAULT_CAP)
    picked = cap_category(items, cap)
    count = 0
    for it in picked:
        name = it['name'].strip()
        img = it['img']
        if not name or not img:
            continue
        key = name.lower()
        if key in seen_names or img in seen_imgs:
            continue
        seen_names.add(key)
        seen_imgs.add(img)
        base, weight = split_weight(name)
        # capitalize brand-ish names nicely: keep as-is mostly, just trim
        final.append({
            'name': base if base else name,
            'weight': weight,
            'price': round(float(it['price']), 2),
            'img': img,
            'cat': cat,
        })
        count += 1
    per_cat_count[cat] = count

print("Final product count:", len(final))
for k, v in per_cat_count.items():
    print(f"  {k}: {v}")

with open('final_products.json', 'w') as f:
    json.dump(final, f, ensure_ascii=False, indent=1)
