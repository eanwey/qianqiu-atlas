import sys,math,os,urllib.request,concurrent.futures as cf
out=sys.argv[1]
def rng(z,w,s,e,n):
    N=2**z; y=lambda la:(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*N
    return [(z,x,yy) for x in range(int((w+180)/360*N),int((e+180)/360*N)+1) for yy in range(int(y(n)),int(y(s))+1)]
T=rng(6,64,10,144,58)+rng(8,94.5,19.5,114.5,36.5)
def get(t):
    f=f"{out}/{t[0]}_{t[1]}_{t[2]}.png"
    if os.path.exists(f): return 0
    for i in range(4):
        try:
            b=urllib.request.urlopen("https://s3.amazonaws.com/elevation-tiles-prod/terrarium/%d/%d/%d.png"%t,timeout=20).read()
            open(f,'wb').write(b); return len(b)
        except Exception as e: err=e
    return f"fail {t} {err}"
with cf.ThreadPoolExecutor(24) as p: r=list(p.map(get,T))
print(len(T),'tiles',round(sum(x for x in r if isinstance(x,int))/1e6,1),'MB',[x for x in r if isinstance(x,str)][:5])
