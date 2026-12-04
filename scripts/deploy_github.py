# -*- coding: utf-8 -*-
"""
WITRON 站点 → GitHub Pages 全自动部署

用法：
    python scripts/deploy_github.py --token ghp_xxx
    # 或
    set GITHUB_TOKEN=ghp_xxx && python scripts/deploy_github.py

做四件事：
    1. 校验 token，取账号名
    2. 建公开仓库 witron-web（已存在则复用）
    3. git push 推代码
    4. 开通 Pages（main / root）+ 绑定 www.witroninc.com

需要 token 权限：repo（classic）或 仓库读写 + Pages 读写（fine-grained）
"""
import argparse
import json
import os
import subprocess
import sys
import time
import urllib.request
import urllib.error

API = 'https://api.github.com'
REPO = 'witron-web'
CNAME = 'www.witroninc.com'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def call(method, path, token, payload=None, expect=(200, 201, 204)):
    url = API + path
    data = json.dumps(payload).encode() if payload is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header('Authorization', 'Bearer ' + token)
    req.add_header('Accept', 'application/vnd.github+json')
    req.add_header('X-GitHub-Api-Version', '2022-11-28')
    req.add_header('User-Agent', 'witron-deploy')
    if data:
        req.add_header('Content-Type', 'application/json')
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            body = r.read().decode('utf-8', 'replace')
            return r.status, (json.loads(body) if body.strip() else {})
    except urllib.error.HTTPError as e:
        body = e.read().decode('utf-8', 'replace')
        try:
            parsed = json.loads(body)
        except Exception:
            parsed = {'raw': body[:300]}
        if e.code in expect:
            return e.code, parsed
        raise SystemExit('GitHub API %s %s -> %s\n%s' % (method, path, e.code, json.dumps(parsed, ensure_ascii=False, indent=2)))


def run(cmd, cwd=ROOT, check=True):
    print('  $ ' + cmd)
    p = subprocess.run(cmd, shell=True, cwd=cwd, capture_output=True, text=True, encoding='utf-8', errors='replace')
    out = (p.stdout or '') + (p.stderr or '')
    if check and p.returncode != 0:
        print(out)
        raise SystemExit('命令失败：' + cmd)
    if out.strip():
        print('    ' + out.strip().replace('\n', '\n    ')[:900])
    return p.returncode


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--token', default=os.environ.get('GITHUB_TOKEN', ''))
    ap.add_argument('--repo', default=REPO)
    ap.add_argument('--cname', default=CNAME)
    args = ap.parse_args()

    token = (args.token or '').strip()
    if not token:
        raise SystemExit('缺少 token。用法：python scripts/deploy_github.py --token ghp_xxx')

    print('\n[1/4] 校验 token')
    st, me = call('GET', '/user', token)
    owner = me.get('login')
    if not owner:
        raise SystemExit('token 无效')
    print('  账号：%s' % owner)

    print('\n[2/4] 创建仓库 %s/%s' % (owner, args.repo))
    st, repo = call('POST', '/user/repos', token,
                    {'name': args.repo, 'private': False, 'auto_init': False,
                     'description': 'WITRON corporate website (KO/EN/ZH)'},
                    expect=(201, 422))
    if st == 422:
        print('  仓库已存在，复用')
        st, repo = call('GET', '/repos/%s/%s' % (owner, args.repo), token)
    print('  %s' % repo.get('html_url', ''))

    print('\n[3/4] 推送代码')
    remote = 'https://x-access-token:%s@github.com/%s/%s.git' % (token, owner, args.repo)
    run('git remote remove origin', check=False)
    run('git remote add origin "%s"' % remote)
    run('git branch -M main')
    run('git push -u origin main --force')
    # 立刻把 token 从 remote 里摘掉
    run('git remote set-url origin "https://github.com/%s/%s.git"' % (owner, args.repo), check=False)

    print('\n[4/4] 开通 Pages')
    st, pages = call('POST', '/repos/%s/%s/pages' % (owner, args.repo), token,
                     {'source': {'branch': 'main', 'path': '/'},
                      'cname': args.cname, 'build_type': 'legacy'},
                     expect=(201, 409, 422))
    if st in (409, 422):
        print('  Pages 已存在，更新配置')
        call('PUT', '/repos/%s/%s/pages' % (owner, args.repo), token,
             {'source': {'branch': 'main', 'path': '/'}, 'cname': args.cname},
             expect=(200, 204, 422))
        call('PUT', '/repos/%s/%s/pages' % (owner, args.repo), token,
             {'cname': args.cname}, expect=(200, 204, 422))

    print('\n  等待首次构建…')
    url = None
    for i in range(20):
        time.sleep(6)
        st, pg = call('GET', '/repos/%s/%s/pages' % (owner, args.repo), token, expect=(200, 404))
        if st == 404:
            continue
        print('  状态：%s  %s' % (pg.get('status'), pg.get('html_url', '')))
        if pg.get('status') == 'built':
            url = pg.get('html_url')
            break

    print('\n' + '=' * 56)
    print('仓库    https://github.com/%s/%s' % (owner, args.repo))
    print('临时站  https://%s.github.io/%s/' % (owner, args.repo))
    print('自定义  https://%s' % args.cname)
    if url:
        print('Pages   %s（已构建完成）' % url)
    else:
        print('Pages   仍在构建，通常 1-3 分钟内完成')
    print('=' * 56)
    print("""
下一步（需要你在 Cloudflare 操作 DNS）：

  CNAME  www   →  %s.github.io    （灰云 DNS only）
  A      @     →  185.199.108.153
  A      @     →  185.199.109.153
  A      @     →  185.199.110.153
  A      @     →  185.199.111.153

DNS 生效后回到 GitHub 仓库 Settings → Pages，
等提示 "DNS check successful"，勾选 Enforce HTTPS。
""" % owner)


if __name__ == '__main__':
    main()
