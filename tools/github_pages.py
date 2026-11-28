"""Enable Actions-based Pages using Git's configured credential helper.
Credentials stay in process memory and are never printed or saved.
"""
import subprocess,json,urllib.request,urllib.error
repo='tylerbailey216/Parallel-Universe'
result=subprocess.run(['git','credential','fill'],input='protocol=https\nhost=github.com\n\n',text=True,capture_output=True,check=True)
credential=dict(line.split('=',1) for line in result.stdout.splitlines() if '=' in line)
headers={'Authorization':'Bearer '+credential['password'],'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'Parallel-Universe-setup'}
def call(path,method='GET',data=None):
    req=urllib.request.Request('https://api.github.com/repos/'+repo+path,headers=headers,method=method,data=json.dumps(data).encode() if data else None)
    try:
        with urllib.request.urlopen(req) as response:return json.load(response) if response.status!=204 else {}
    except urllib.error.HTTPError as e:
        print('GitHub API',e.code,e.read().decode());raise SystemExit(1)
pages=call('/pages','POST',{'build_type':'workflow'})
print('Pages enabled:',pages.get('html_url'))
call('/actions/workflows/pages.yml/dispatches','POST',{'ref':'main'})
print('Deployment requested')
