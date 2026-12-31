"""Gives every inner page the home page's "Head to heel" look: header, footer, lettering and a photo of a woman.

Run from the repo root: python3 scripts/heel_look.py
Safe to run again: pages that already have the look are skipped, and new blog posts get it automatically
(see .github/workflows/product-carousel.yml). Article text, product links, search tags and page addresses stay as they are.
The footer is copied from index.html. Styles: assets/heel.css and assets/heel-pages.css. Script: assets/heel-pages.js.

To change the woman on a page, edit PAGES below: page -> name in WOMEN. The photo moves from the first view to the
second one while the page is read; a view is (across, down, zoom) on the photo. Photos are free Unsplash photos.
"""
import html
import pathlib
import re

V = "2"
MARK = "heel-pages.css"
W = {  # name: (photo, what it shows, first view, last view, colour set from heel.css)
    "bob": ("1779400202112-f1661a4c8637", "Young blonde woman with a sleek bob in a black blazer dress", (.56, .27, 4.4), (.56, .4, 2.2), "dinner"),
    "whole": ("1779400202112-f1661a4c8637", "Young blonde woman in a black blazer dress, dark socks and polished shoes", (.56, .56, 1.12), (.56, .58, 1.12), "dinner"),
    "blazer": ("1779400202112-f1661a4c8637", "Young blonde woman in a black blazer dress, dark socks and polished shoes", (.56, .29, 3.2), (.58, .88, 2.6), "dinner"),
    "face": ("1779400202112-f1661a4c8637", "Close view of a young blonde woman with clear skin", (.56, .265, 5.4), (.56, .285, 4), "dinner"),
    "suit": ("1584273143981-41c073dfe8f8", "Woman with a fringe in a navy trouser suit", (.473, .23, 3.2), (.49, .88, 2.4), "work"),
    "suitbag": ("1584273143981-41c073dfe8f8", "Woman in a navy trouser suit carrying a grey handbag", (.42, .28, 2.4), (.33, .66, 3.2), "work"),
    "bride": ("1677447685920-377f4d4617b4", "Smiling woman with very long wavy blonde hair and small white flowers in it", (.55, .35, 2.8), (.58, .55, 1.9), "wedding"),
    "fringe": ("1771591455503-76b2b0b1a36c", "Black and white portrait of a woman with a fringe and pinned-up black hair", (.5, .33, 1.9), (.5, .6, 1.4), "weekend"),
    "heels": ("1771591350917-1dc566e5d76a", "Black and white photo of a woman crouching in black heels and lace tights", (.45, .4, 2), (.52, .8, 2), "weekend"),
    "breeze": ("1628258588617-961d31883212", "Smiling woman by the sea with long brown hair blowing in the wind", (.48, .27, 3.4), (.54, .42, 2.1), "gym"),
    "trench": ("1529399447871-731cff7f696b", "Woman in a beige trench coat, long navy skirt and tan boots", (.36, .24, 2.6), (.46, .86, 1.9), "wedding"),
    "roll": ("1614786269829-d24616faf56d", "Smiling blonde woman in a black suit and roll-neck", (.49, .22, 3.4), (.5, .88, 2.8), "dinner"),
    "sleek": ("1772631943182-40f7dd301ab1", "Woman with long sleek black hair over one shoulder", (.52, .34, 1.7), (.45, .66, 1.5), "work"),
    "red": ("1524550158212-33f2ff985344", "Smiling woman with long copper red hair among fir trees", (.5, .42, 1.6), (.52, .6, 1.4), "wedding"),
    "curls": ("1611590027211-b954fd027b51", "Profile of a woman with full dark curls", (.6, .42, 1.12), (.5, .62, 1.12), "wedding"),
    "chestnut": ("1566039262729-6d0a74e80cce", "Woman with long glossy chestnut curls", (.5, .32, 1.6), (.5, .66, 1.4), "gym"),
    "flip": ("1583843364289-0d1b2978874c", "Woman tossing long blonde hair across her face", (.5, .38, 1.6), (.6, .56, 1.5), "dinner"),
}
PAGES = {
    "about": "whole", "contact": "breeze", "faq": "suit", "guides": "roll", "404": "heels",
    "author/shaheen-arif/index": "suit", "blog/index": "roll",
    "blog/affordable-human-hair-wigs-for-everyday-wear": "bob", "blog/best-facial-cleansing-devices": "face",
    "blog/best-hair-extensions-for-thin-hair-growth": "bride", "blog/best-heated-hair-brush": "breeze",
    "blog/best-tote-bags-for-work": "suitbag", "blog/best-winter-boots-for-women-cyber-monday": "trench",
    "blog/brazilian-body-wave-bundles-for-fine-hair": "chestnut", "blog/glueless-lace-front-wig-for-beginners": "sleek",
    "blog/hair-extensions-vs-wigs-comparison": "red", "blog/how-to-choose-a-hair-wig": "fringe",
    "blog/how-to-choose-everyday-apparel-brands-work-casual": "suit", "blog/how-to-choose-skincare-products-for-women": "face",
    "blog/how-to-style-curly-wigs-without-frizz": "curls", "blog/jumy-bee-halloween-hair-care-sale": "flip",
    "blog/pre-loved-designer-bags-dubai": "suitbag", "blog/statement-shoes-for-women-every-woman-should-own": "heels",
    "blog/thinning-hair-women-styling-scalp-care-laser": "flip", "blog/winter-hair-care-for-women-wigs-extensions": "bride",
    "blog/women-s-fashion-complete-guide-building-a-versatile-wardrobe": "blazer", "blog/womens-fashion-guide-2027": "roll",
    "blog/womens-winter-style-guide-usa": "trench",
}
# new posts: the first word group found in the address picks the women, in turn
TOPICS = ((r"bag|tote|purse|clutch|wallet", ("suitbag",)), (r"shoe|heel|boot|sneaker|sandal", ("heels", "blazer")), (r"curl|kinky|coily|afro", ("curls", "chestnut")),
          (r"hair|wig|lace|bundle|scalp|extension|braid", ("sleek", "red", "bride", "chestnut", "flip", "bob")),
          (r"skin|face|facial|serum|sunscreen|makeup|lip|beauty|device", ("face", "fringe")), (r"coat|jacket|winter|fall|autumn", ("trench",)),
          (r"active|gym|legging|workout|sport|bra\b", ("breeze",)), (r"work|office|suit", ("suit",)), (r"wedding|bridesmaid|prom", ("bride",)))
SKIP = ("index", "google77d0e4245e3633a5")
WIDE = ("uae", "saudi")  # these open with their own skyline photo
STOPS = ("hair", "face", "jewelry", "dress", "bag", "body", "shoes")
OLD_CSS = re.compile(r'\s*<link rel="stylesheet"[^>]*href="[^"]*(?:style|blog-(?:bot|post|compare|base))\.css[^"]*"[^>]*>')
# layout styles of the older templates; anything else a page brings (a new product block, say) is kept
OLD_STYLE = re.compile(r'<style id="(?:brand-css|gsx-visuals-style|xg-css)">.*?</style>|<style>\s*(?:\.amz-post-picks|body\{margin:0;font|\.uae section|main\.site-shell).*?</style>', re.S)

home = pathlib.Path("index.html").read_text(encoding="utf-8")
FOOTER = re.search(r'<footer class="site-footer">.*?</footer>', home, re.S).group(0)
FOOTER = re.sub(r'href="(?!https?:|mailto:|tel:|/|#)', 'href="/', FOOTER)
FOOTER = FOOTER.replace('<li><a href="/faq">', '<li><a href="/blog/">Articles</a></li><li><a href="/faq">', 1)
FOOTER = FOOTER.replace('<li><a href="/affiliate-disclosure">', '<li><a href="/about">About</a></li><li><a href="/contact">Contact</a></li><li><a href="/affiliate-disclosure">', 1)
HEADER = ('<header class="top"><a class="logo" href="/">WomenStyle</a><nav class="shop" aria-label="Shop, head to heel">%s</nav>'
          '<nav aria-label="Pages"><a href="/guides">Guides</a><a href="/faq">Q&amp;A</a></nav></header>'
          % "".join('<a href="/#%s">%s</a>' % (s, s.capitalize()) for s in STOPS))
LETTER = ('<section class="letter" aria-labelledby="letter-h"><div class="wide"><h2 id="letter-h">One email, now and then</h2>'
          '<form action="https://bostondaily.us/api/subscribe" method="POST" data-letter><input type="hidden" name="site" value="womenstyle.win">'
          '<input type="hidden" name="from_name" value="WomenStyle"><input class="vh" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">'
          '<label for="letter-e">New picks and guides by email</label><div class="line-in"><input id="letter-e" type="email" name="email" required autocomplete="email" placeholder="Your email address">'
          '<button type="submit">Subscribe</button></div><label class="agree"><input type="checkbox" name="consent" value="yes" required> I agree to receive emails from WomenStyle. '
          'Unsubscribe anytime. <a href="/privacy">Privacy</a></label><p role="status" aria-live="polite"></p></form></div></section>')
BADGE = re.compile(r'(?:<!-- gs-powered-by -->)?\s*<div class="gs-powered-by".*?</a></div>', re.S)


def woman(slug):
    if slug in PAGES:
        return PAGES[slug]
    if not slug.startswith("blog/"):
        return None
    for words, names in TOPICS:
        if re.search(words, slug):
            return names[sum(map(ord, slug)) % len(names)]
    return ("blazer", "roll", "suit")[sum(map(ord, slug)) % 3]


def picture(name):
    pid, alt, a, b, _ = W[name]
    src = lambda w: "https://images.unsplash.com/photo-%s?auto=format&amp;w=%d&amp;q=74" % (pid, w)
    view = lambda v: " ".join("%g" % x for x in v)
    return ('<div class="her" data-from="%s" data-to="%s"><img src="%s" srcset="%s 900w, %s 1800w" sizes="(max-width:820px) 160vw, 110vw" alt="%s" fetchpriority="high" decoding="async"></div>'
            % (view(a), view(b), src(900), src(900), src(1800), html.escape(alt)))


def restyle(s, slug):
    i = s.index("<body")
    head, body = s[:i], s[i:]
    head = OLD_STYLE.sub("", OLD_CSS.sub("", head))
    body = OLD_STYLE.sub("", body)
    head = re.sub(r'<meta name="theme-color"[^>]*>', "", head)
    head = head.replace("</head>", '<meta name="theme-color" content="#ffffff"><link rel="preload" href="/assets/fonts/six-caps.woff2" as="font" type="font/woff2" crossorigin>'
                        '<link rel="stylesheet" href="/assets/heel.css?v=10"><link rel="stylesheet" href="/assets/%s?v=%s"></head>' % (MARK, V), 1)
    m = re.search(r"<main\b[^>]*>(.*)</main>", body, re.S)
    main = m.group(1)
    before = re.sub(r"^<body[^>]*>", "", body[:m.start()])
    after = re.sub(r"</body>.*", "", body[m.end():], flags=re.S)
    letter = "fs-nl" in after or slug.startswith("blog/")
    note = re.search(r'<p class="affiliate-note">.*?</p>', before, re.S)
    after = re.sub(r'<footer\b.*?</footer>', "", after, flags=re.S)
    after = re.sub(r'<script id="w3f-handler">.*?</script>|<script src="/?assets/main\.js[^>]*></script>', "", BADGE.sub("", after), flags=re.S)
    # parts of the older templates that the new header replaces
    main = re.sub(r'<p class="fs-back-row">.*?</p>', "", main, flags=re.S)
    main = re.sub(r'^\s*<p><a href="https://womenstyle\.win/">WomenStyle</a></p>', "", main)
    main = re.sub(r'<span class="eyebrow">[^<]*</span>', "", main)
    main = re.sub(r'<figure class="hero-image">(?:(?!</figure>).)*?og-image\.jpg.*?</figure>', "", main, flags=re.S)
    main = re.sub(r'<span class="pick-cta">[^<]*</span>', '<span class="pick-cta">View product</span>', main)
    main = re.sub(r"(<table\b.*?</table>)", r'<div class="scroll" tabindex="0" role="region" aria-label="Table, scroll sideways">\1</div>', main, flags=re.S)
    widget = re.search(r'\s*<script async src="https://chambelli\.getservices\.ai/widget\.js"[^>]*></script>\s*', main)
    if widget:  # the product row goes under the page, not above the heading
        main = main.replace(widget.group(0), "", 1)
        after = '<div class="wide chamb">%s</div>' % widget.group(0).strip() + after
    who = woman(slug)
    kind = "gulf" if slug in WIDE else "read" if who else "plain"
    tone = W[who][4] if who else "dinner"
    page = '%s<main id="main">%s%s</main>' % (HEADER, note.group(0) if note else "", main)
    if who:
        page = '<div class="book">%s<div class="page">%s</div></div>' % (picture(who), page)
    else:
        page = '<div class="page">%s</div>' % page
    return (head + '<body class="hh in %s" data-w="%s"><a class="skip" href="#main">Skip to content</a>' % (kind, tone) + page + after.strip()
            + (LETTER if letter else "") + FOOTER + '<script src="/assets/heel-pages.js?v=%s" defer></script></body></html>\n' % V)


if __name__ == "__main__":
    n = 0
    for p in sorted(pathlib.Path(".").rglob("*.html")):
        slug = p.as_posix()[:-5]
        if any(x.startswith(".") or x == "node_modules" for x in p.parts) or slug in SKIP:
            continue
        s = p.read_text(encoding="utf-8")
        if MARK in s or "<main" not in s or "<body" not in s or 'http-equiv="refresh"' in s:
            continue
        p.write_text(restyle(s, slug), encoding="utf-8")
        n += 1
    print("pages given the look:", n)
