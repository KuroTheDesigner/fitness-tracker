"""Anatomy in local bone space. Dimensions are metres, +Z faces the viewer."""
from mathutils import Vector, Matrix
from math import sin,cos,pi,radians,sqrt
V=lambda *a: Vector(a)
O=V(0,0,0)
X,Y,Z=V(1,0,0),V(0,1,0),V(0,0,1)
def unit(v): return v.normalized()
def frame(y,x=X):
    y=unit(y)
    if abs(unit(x).dot(y))>.998: x=Z
    z=unit(x.cross(y))
    return Matrix((y.cross(z),y,z)).transposed()
def tilt(a):
    return Matrix.Rotation(radians(a),3,'X')
def ik(a,b,l,r,pole):
    d=b-a
    h=(d.length_squared+l*l-r*r)/(2*d.length)
    u=unit(d)
    return a+h*u+sqrt(max(0,l*l-h*h))*unit(pole-u.dot(pole)*u)

class Mesh:
    def __init__(self):
        self.v,self.f,self.m=[],[],[]
    def rings(self,mat,profile,n=12,p=O,R=None):
        # (height, width radius, depth radius, lateral and depth offsets)
        start=len(self.v)
        for j,(y,w,d,*shift) in enumerate(profile):
            x,z=shift or (0,0)
            for i in range(n):
                a=i*2*pi/n
                q=V(x+w*cos(a),y,z+d*sin(a))
                self.v.append(p+(R@q if R else q))
                k=start+j*n+i
                h=start+j*n+(i+1)%n
                if j: self.f.append((k-n,k,h,h-n))
                if i>1:
                    if not j:self.f.append((start,k-1,k))
                    if j==len(profile)-1:self.f.append((start+j*n,k,k-1))
        self.m.extend([mat]*(len(self.f)-len(self.m)))
    def oval(self,m,p,w,h,d,R=None,n=10):
        self.rings(m,[(h*y,w*f,d*f) for y,f in [(-.99,.14),(-.72,.7),(-.25,.97),(.25,.97),(.72,.7),(.99,.14)]],n,p,R)
    def rod(self,m,a,b,r,n=12):
        l=(b-a).length
        e=min(r*.22,l*.17)
        self.rings(m,[(0,r*.87,r*.87),(e,r,r),(l-e,r,r),(l,r*.87,r*.87)],n,a,frame(b-a))
    def box(self,m,p,w,h,d,R=None):
        e=min(w,h,d)*.12
        # chamfered rectangular profile
        start=len(self.v)
        for y,s in [(-h/2,e),(-h/2+e,0),(h/2-e,0),(h/2,e)]:
            a,b=w/2-s,d/2-s
            for x,z in [(a,b-e),(a-e,b),(-a+e,b),(-a,b-e),(-a,-b+e),(-a+e,-b),(a-e,-b),(a,-b+e)]:
                q=V(x,y,z)
                self.v.append(p+(R@q if R else q))
        for i in range(24):
            k=start+i
            t=k+1 if i%8!=7 else k-7
            self.f.append((k,k+8,t+8,t))
        self.f.extend([tuple(range(start,start+8)),tuple(range(start+31,start+23,-1))])
        self.m.extend([m]*(len(self.f)-len(self.m)))

def anatomy(primary,secondary,openhands):
    parts={}
    def color(group):return 'prime' if group==primary else 'assist' if group in secondary else 'cloth' if group in ('Glutes','Abductors') else 'skin'
    def part(name):
        parts[name]=Mesh()
        return parts[name]
    skin='skin'
    t=part('Spine')
    t.rings(skin,[(-.045,.122,.098),( .06,.144,.107),(.15,.125,.097),(.23,.136,.104),(.34,.169,.119),(.425,.187,.118),(.49,.184,.096),(.53,.127,.075),(.55,.067,.059)],20)
    t.rings(skin,[(.49,.084,.076),(.555,.063,.06),(.65,.061,.059)],14)
    head=part('Head')
    head.rings(skin,[(-.115,.028,.036,0,.042),(-.093,.058,.065,0,.026),(-.051,.077,.084,0,.012),(.012,.088,.102,0,.002),(.069,.084,.095,0,-.003),(.105,.064,.075,0,-.008),(.127,.031,.038,0,-.009),(.131,.005,.007,0,-.009)],18)
    pelvis=part('Pelvis')
    pelvis.rings('cloth',[(-.081,.149,.103),(-.015,.168,.129),(.058,.154,.129),(.112,.14,.109)],18)
    pelvis.rings('seam',[(.088,.147,.116),(.113,.143,.112)],18)
    for s in [-1,1]:
        side='.L' if s<0 else '.R'
        head.oval(skin,V(s*.085,-.009,0),.012,.027,.016,n=8)
        def sculpt(mesh,g,rows,n=10):
            mesh.rings(color(g),[(y,w,d,s*x,z) for y,w,d,x,z in rows],n)
        sculpt(t,'Chest',[(.336,.035,.015,.055,.104),(.35,.069,.03,.074,.106),(.382,.086,.039,.089,.106),(.433,.091,.043,.094,.102),(.476,.085,.03,.094,.093),(.501,.053,.017,.082,.084)],14)
        sculpt(t,'Back',[(.136,.018,.012,.085,-.07),(.235,.049,.034,.105,-.066),(.34,.07,.054,.116,-.063),(.426,.067,.059,.115,-.063),(.485,.046,.032,.109,-.07)],12)
        sculpt(t,'Back',[(.255,.012,.01,.021,-.101),(.39,.049,.028,.052,-.107),(.465,.084,.043,.086,-.083),(.512,.075,.036,.087,-.059),(.58,.018,.018,.042,-.046)])
        for j in range(4):
            t.oval(color('Abs'),V(s*.035,.138+j*.056,.094+j*.006),.034,.032,.014+j*.001,n=8)
        sculpt(t,'Abs',[(.097,.01,.009,.092,.066),(.18,.026,.02,.091,.074),(.269,.035,.019,.104,.075),(.334,.018,.014,.131,.072)])
        if color('Glutes')!='cloth':pelvis.oval(color('Glutes'),V(s*.077,.004,-.068),.089,.097,.081,n=12)
        leg=part('Thigh'+side)
        leg.rings('cloth',[(-.044,.066,.076),(.036,.092,.103),(.129,.09,.096),(.154,.088,.092)],14)
        leg.rings('seam',[(.14,.09,.095),(.156,.089,.094)],14)
        leg.rings(skin,[(.105,.081,.083),(.205,.078,.084),(.317,.063,.069),(.39,.054,.056),(.44,.052,.052),(.468,.035,.036)],12)
        sculpt(leg,'Quads',[(.145,.054,.027,.008,-.06),(.211,.068,.039,.012,-.057),(.29,.06,.037,.009,-.051),(.37,.037,.021,.001,-.056),(.414,.017,.011,0,-.052)])
        sculpt(leg,'Quads',[(.147,.022,.029,.057,-.017),(.24,.034,.053,.054,-.015),(.324,.026,.041,.046,-.019),(.385,.011,.023,.04,-.028)])
        leg.oval(color('Quads'),V(-s*.034,.342,-.035),.032,.071,.032,n=8)
        sculpt(leg,'Adductors',[(.143,.019,.04,-.062,0),(.197,.027,.048,-.059,0),(.286,.019,.031,-.052,-.004),(.341,.009,.019,-.048,-.01)])
        if primary=='Abductors':sculpt(leg,'Abductors',[(.035,.015,.021,.083,.012),(.092,.025,.049,.08,.016),(.175,.024,.045,.074,.014),(.29,.011,.022,.071,.004)])
        for k in [-1,1]:
            sculpt(leg,'Hamstrings',[(.14,.03,.026,k*.032,.06),(.218,.041,.041,k*.037,.053),(.295,.032,.033,k*.034,.049),(.387,.014,.015,k*.038,.032)])
        shin=part('Shin'+side)
        shin.rings(skin,[(-.049,.028,.032),(-.016,.052,.055),(.027,.054,.057),(.115,.055,.06,0,.009),(.21,.044,.048,0,.012),(.341,.029,.031),(.406,.034,.036),(.438,.024,.026)],12)
        for k in [-1,1]:
            sculpt(shin,'Calves',[(.025,.012,.011,.02*k,.04),(.084,.03,.034,.026*k,.043),(.139,.034,.039,.024*k,.048),(.213,.02,.024,.017*k,.041),(.321,.007,.009,.008*k,.028)],8)
        foot=part('Foot'+side)
        foot.rings(skin,[(-.075,.029,.028,0,-.027),(-.05,.039,.039,0,-.028),(.01,.043,.055,0,-.012),(.065,.046,.037,0,-.027),(.119,.054,.029,0,-.037),(.176,.05,.021,0,-.044),(.198,.032,.013,-s*.012,-.049)],12,O,tilt(90) @ Matrix.Rotation(pi,3,"Y"))
        arm=part('UpperArm'+side)
        arm.rings(skin,[(-.059,.041,.044),(.002,.072,.072),(.102,.056,.058),(.199,.05,.054),(.283,.04,.039),(.326,.033,.033)],12)
        sculpt(arm,'Shoulders',[(-.074,.019,.021,0,0),(-.055,.06,.058,.001,0),(-.012,.08,.084,.008,0),(.044,.078,.08,.012,0),(.103,.052,.058,.02,0),(.151,.018,.017,.04,0)],14)
        sculpt(arm,'Biceps',[(.068,.023,.018,0,-.048),(.129,.044,.033,-.004,-.042),(.191,.045,.037,-.005,-.042),(.236,.033,.026,-.006,-.039),(.284,.013,.012,0,-.032)])
        sculpt(arm,'Triceps',[(.038,.028,.019,0,.047),(.103,.052,.036,.002,.039),(.17,.051,.036,.004,.041),(.238,.034,.023,.006,.039),(.304,.016,.011,0,.033)])
        fore=part('Forearm'+side)
        fore.rings(color('Forearms'),[(-.036,.021,.024),(-.014,.041,.041),(.051,.051,.052),(.098,.048,.046),(.179,.034,.035),(.244,.028,.027),(.278,.031,.024)],12)
        hand=part('Hand'+side)
        if openhands:
            hand.oval(skin,O,.045,.026,.063)
            for i in range(4):hand.oval(skin,V((i-1.5)*.02,-.009,.072),.011,.016,.054,n=6)
        else:
            hand.oval(skin,V(0,0,-.018),.052,.049,.039)
            for i in range(4):hand.oval(skin,V((i-1.5)*.021,0,.023),.012,.042,.022,n=6)
            hand.oval(skin,V(-s*.037,.021,.011),.021,.034,.031,n=8)
    return parts
