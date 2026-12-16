"""Turn ./out (static export) into ./preview: a copy that works when hosted under any sub-path
(e.g. a sandboxed preview host). Renames _next -> next-static, makes asset URLs relative,
adds a per-page <base href>, and turns internal link clicks into full page loads of index.html files.
Not used for production deployments."""
import os, re, shutil, sys
src, dst = sys.argv[1] if len(sys.argv) > 1 else "out", sys.argv[2] if len(sys.argv) > 2 else "preview"
shutil.rmtree(dst, ignore_errors=True); shutil.copytree(src, dst)
os.chdir(dst)
shutil.rmtree("admin", ignore_errors=True); shutil.rmtree("_not-found", ignore_errors=True)
for d, _, fs in os.walk("."):
    for f in fs:
        if f.endswith(".txt") and f != "robots.txt": os.remove(os.path.join(d, f))
os.rename("_next", "next-static")
PRE = r'(?<=["\'(=])'; DIRS = "next-static|media|brand|fonts"
NAV = """<script>(function(){document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||a.target)return;var h=a.getAttribute('href');if(h.charAt(0)==='#'||/^(mailto|tel):/.test(h))return;var u=new URL(a.href,location.href);if(u.origin!==location.origin)return;e.preventDefault();e.stopPropagation();var p=u.pathname;if(/\\/$/.test(p))p+='index.html';location.href=p+u.search+u.hash;},true);})();</script>"""
for d, _, fs in os.walk("."):
    for f in fs:
        p = os.path.join(d, f)
        if f.endswith((".js", ".css", ".html")):
            s = open(p, encoding="utf8").read()
            s = s.replace("/_next/", "/next-static/").replace('"_next/', '"next-static/')
            if f.endswith(".css"):
                s = s.replace("url(/fonts/", "url(../../../fonts/")
            elif f.endswith(".js"):
                s = re.sub(PRE + r"/(" + DIRS + r")/", r"\1/", s)
            else:
                depth = 0 if d == "." else len(os.path.relpath(d, ".").split(os.sep))
                s = re.sub(PRE + r"/(" + DIRS + r")/", r"\1/", s)
                s = re.sub(r'(?<=href=")/((?:ar|en)/[^"]*)', r"\1", s)
                s = s.replace("location.replace('./'+l+'/')", "location.replace('./'+l+'/index.html')")
                s = s.replace("<head>", f'<head><base href="{"../" * depth or "./"}">' + NAV, 1)
            open(p, "w", encoding="utf8").write(s)
print("preview ready:", dst)
