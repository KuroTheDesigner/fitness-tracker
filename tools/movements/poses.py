from athlete import *
from math import acos, degrees
I=Matrix.Identity(3)
def grip_frame(axis):
    # X runs through the knuckles and along the handle.
    guide=X if abs(axis.x)<.95 else Y
    return frame(axis.cross(guide),axis)
def weight(m,bar=False):
    l=1.1 if bar else .17
    m.rod('chrome',-X*l,X*l,.015)
    for s in [-1,1]:
        u=X*s
        a=.72 if bar else .064
        r=.225 if bar else .089
        m.rod('steel',u*(a-.012),u*l,.026)
        for j in range(2):
            q=a+j*.043
            m.rod('steel',u*q,u*(q+.042),r,32 if bar else 12)
        for q in [a-.002,a+.089]:
            m.rod('edge',u*(q-.003),u*q,r*.76,24 if bar else 12)
            m.rod('steel',u*(q-.005),u*(q+.002),r*.64,24 if bar else 12)
        m.rod('chrome',u*(a+.089),u*(l+.001),.023)
def bench(m,z=0,x=0,length=1.32,wide=.3):
    m.box('pad',V(x,.391,z),wide,.078,length)
    m.box('steel',V(x,.325,z),.09,.065,length*.95)
    for s in [-1,1]:
        q=V(x,0,z+s*length*.35)
        m.box('steel',q+.177*Y,.074,.31,.076)
        m.box('edge',q+.028*Y,.48,.056,.085)
def tower(m,z):
    m.box('steel',V(0,.042,z),.68,.084,.48)
    m.box('steel',V(0,2.245,z),.47,.09,.32)
    for s in [-1,1]:
        m.box('steel',V(s*.204,1.15,z),.047,2.23,.07)
        m.rod('chrome',V(s*.094,.08,z),V(s*.094,2.2,z),.012)
    for j in range(10):m.box('steel',V(0,.118+j*.049,z),.34,.045,.178)
def solve(i,t,parts=None):
    M={}
    def bone(name,p=O,R=I,k=1):
        M[name]=(p,R,V(1,k,1))
        if parts is not None:
            if name not in parts:parts[name]=Mesh()
            return parts[name]
    rack=bone('Frame')
    def line(name,a,b,r=.006,mat='edge'):
        m=bone(name,a,frame(b-a),(b-a).length)
        if m:m.rod(mat,O,Y,r)
    def dumb(name,p,axis):
        m=bone(name,p,grip_frame(axis))
        if m:weight(m)
    def bar(p):
        m=bone('Load',p)
        if m:weight(m,True)
    def pulley(p,q):
        line('Cable',p,q)
        if rack:
            rack.rod('edge',q-X*.034,q+X*.034,.065,24)
            rack.rod('steel',q,q+Z*.27,.029)
        line('Return',V(0,.72+.29*t,stack),V(0,2.2,stack))
        m=bone('Stack',V(0,.59+.29*t,stack))
        if m:
            for j in range(3):m.box('edge',Y*(.049*j),.34,.045,.176)
    # Hip, spine inclination from vertical and ankle height
    H=V(0,.909,0)
    a=0
    fy=.066
    width=.134
    stack=1.06
    press=i in (5,6,7,9,10)
    seated=i in (15,18,19,33,34,35)
    if i<=3:
        H=V(0,.909-.402*t,-.282*t)
        a=(29 if i==2 else 22)*t
        width=.19
    if i==4:H=V(0,.909-.381*t,-.276*t);a=10*t
    if press:
        H=V(0,.562,0)
        a=-60 if i>=9 else -90
        if rack:
            if i<9:bench(rack,-.29)
            else:
                bench(rack,.107,length=.29)
                rack.box('pad',V(0,.631,-.421),.32,.08,.96,tilt(30))
                rack.box('steel',V(0,.374,-.69),.085,.748,.083)
                rack.box('edge',V(0,.03,-.69),.48,.06,.09)
    if i==8:
        plank=degrees(acos((.026+.634-.207)/1.31))
        a=plank+(86-plank)*t
        H=V(0,.207,-.81)+.844*(tilt(a)@Y)
    if i in (11,12):
        H=V(0,.901,-.18)
        a=70
        if rack:bench(rack,-.12 if i==11 else .442,-.195,1.46 if i==11 else .56)
    if i==13:
        H=V(0,.573,-.42);a=10-15*t
        stack=1.19
        if rack:
            bench(rack,-.41,length=.57)
            for s in [-1,1]:
                rack.box('pad',V(s*.134,.461,.445),.184,.34,.062,tilt(22))
                rack.rod('steel',V(s*.134,.461,.485),V(s*.134,.06,stack),.032)
    if i==14:
        H=V(0,1.074+.484*t,-.07*t)
        a=-9*t
        if rack:
            rack.rod('edge',V(-.86,2.16,0),V(.86,2.16,0),.019)
            for s in [-1,1]:
                rack.box('steel',V(.815*s,1.08,0),.062,2.16,.062)
                rack.box('steel',V(.815*s,.033,0),.09,.066,.89)
    if i in (16,17,32):
        # Build upward from planted ankles. Opposing segment pitches add
        # to the knee flexion angle even as the hips travel backwards.
        if i==32:
            shin=15*(1-t)**6.3
            thigh=65*(1-t)
            a=63.2*(1-t)
        else:
            thigh=9+16*t
            shin=18-thigh
            a=68*t
        knee_centre=fy*Y+.412*(tilt(shin)@Y)
        H=knee_centre+sqrt(.432**2-.035**2)*(tilt(-thigh)@Y)
    if seated:
        H=V(0,.572,0)
        if rack:bench(rack,.065,length=.492)
        if i==15:
            a=-9;stack=.81
            if rack:
                rack.rod('pad',V(-.29,.683,.278),V(.29,.683,.278),.057)
                rack.rod('steel',V(0,.683,.278),V(0,.683,.81),.023)
                rack.box('steel',V(0,2.25,.48),.083,.082,.76)
        if i==33:a=37
        if i in (18,19,34,35) and rack:
            rack.box('pad',V(0,.764,-.175),.328,.658,.074)
            rack.box('steel',V(0,.58,-.237),.073,.89,.065)
    if i in (13,15,24,26,27) and rack:tower(rack,stack)
    if i in (26,27):a=9
    if i==29:
        angle=-14+44*t
        # Keep the lowest part of the forefoot on the top face.
        fy=.2+max(h*cos(radians(angle))+z*sin(radians(angle))
                  for h,z in ((.066,.119),(.065,.176),(.062,.198)))
        H.y+=fy-.066
        if rack:rack.box('steel',V(0,.1,.26),.64,.2,.322)
    if i==30:
        a=-49-41*t
        H=V(0,.56, -.4)-tilt(a)@Y*.47
        if rack:
            rack.box('pad',V(0,.39,-.425),1.15,.08,.3)
            for s in [-1,1]:rack.box('steel',V(.4*s,.175,-.425),.08,.35,.285)
    if i==31:H=V(0,.146,0);a=-90+29*t
    R=tilt(a)
    U,F=R@Y,R@Z
    S=H+.466*U
    bone('Pelvis',H,tilt(a if i in (5,6,7,8,9,10,11,12,16,17,30,32) else a*.4 if i!=31 else -90))
    bone('Spine',H,R)
    braced=i in (8,16,17,32)
    if braced and parts is not None:
        # Flatten the upper trap silhouette and draw the neck back into
        # line with the thorax, preserving the shared athlete's topology.
        for v in parts['Spine'].v:
            v.z+=.021*max(0,1-abs(v.y-.39)/.16)*max(0,min(1,-v.z/.11))
            v.z-=.038*max(0,min(1,(v.y-.49)/.08))
    bone('Head',H+.681*U+(-.014 if braced else .016)*F,tilt(a+(13*t if i==31 else -7*t if i==28 else 0)))
    if i==1:dumb('Load',S+.236*F,Y)
    if i==2:bar(S+.046*U-.115*F)
    if i in (7,10):bar(S+Y*(.174+.432*t)+Z*(.133-.118*t))
    if i==13:
        grip=S+V(0,-.127-.123*t,.608-.378*t)
        hook=grip+Z*.122
        pulley(hook,V(0,.836,.959))
    if i==15:
        grip=V(0,1.603-.571*t,.157-.086*t)
        m=bone('Load',grip)
        if m:m.rod('chrome',-X*.588,X*.588,.016)
        pulley(grip,V(0,2.201,.169))
    if i in (16,17,32):
        z=.09449+.03251*t if i==32 else knee_centre.z+.087
        dx=.098 if i==17 else .047
        grip=V(0,S.y-sqrt(.634**2-dx**2-(S.z-z)**2),z)
        if i==32:grip.y=max(.225,grip.y)
        if i!=17:bar(grip)
    if i==18:
        q=H+Z*.433-Y*.024
        m=bone('Lever',q,tilt(8+86*t))
        if m:
            m.rod('pad',V(-.29,-.086,.359),V(.29,-.086,.359),.055)
            m.rod('steel',X*.277,V(.277,-.086,.359),.026)
            m.rod('edge',X*.246,X*.31,.067)
        if rack:
            rack.box('steel',V(.278,.28,.433),.067,.56,.072)
            rack.rod('pad',V(-.25,.683,.243),V(.25,.683,.243),.055)
    if i==20:
        grip=S+Y*(.068+.549*t)+Z*(.198*(1-t)+.027)
        bar(grip)
    if i in (24,26,27):
        phi=radians(9+119*t if i==24 else 98-89*t)
        grip=S+V(0,-.306-.318*cos(phi),.111+.318*sin(phi))
        if i!=27:
            m=bone('Load',grip)
            if m:m.rod('chrome',-X*.32,X*.32,.016)
        hook=grip if i!=27 else grip+Y*.255
        pulley(hook,V(0,.132 if i==24 else 2.178,.831))
    if i==28:
        phi=radians(113*(1-t))
        grip=S+V(0,.307+.315*cos(phi),-.059-.315*sin(phi))
        dumb('Load',grip,Y)
    if i==30:bar(H+.144*F)
    for s in [-1,1]:
        side='.L' if s<0 else '.R'
        D=X*s
        hip=H+D*.099
        ankle=D*width+Y*fy
        foot=Matrix.Rotation(s*radians(12 if i<=3 else 4),3,'Y')
        pole=Z+D*(.45 if i<=3 else .08)
        knee=None
        if i in (16,17,32):knee=knee_centre+D*width
        if i==4 and s<0:
            ankle=V(-.14,.066+.139*t+.09*sin(pi*t),-.771*t)
            foot=tilt(63*t)
        if press:ankle=D*.256+V(0,fy,.426)
        if i==8:
            ankle=D*.099+V(0,.207,-.81)
            knee=ankle+.412*U
            foot=tilt(77)
            pole=-Y
        if i in (11,12):
            if s<0 and i==11:
                knee=V(-.181,.491,-.18)
                ankle=V(-.181,.502,-.595)
                foot=tilt(166)
            else:ankle=D*.25+V(0,fy,-.195 if s>0 else -.144)
        if i==13:ankle=D*.134+V(0,.366,.303);foot=tilt(-68);pole=Y
        if i==14:ankle+=V(0,.168+.484*t,-.07*t)
        if seated:ankle=D*.167+V(0,fy,.444)
        if i==18:
            knee=q+D*.123
            ankle=knee+tilt(8+86*t)@Z*.412
            foot=tilt(-79+86*t)
        if i==29:foot=tilt(angle)
        if i==30:ankle=D*.191+V(0,fy,.464)
        if i==31:ankle=D*.152+V(0,fy,.592);pole=Y
        if i in (34,35):
            theta=radians(4+39*(t if i==35 else 1-t))
            d=D*sin(theta)+Z*cos(theta)
            knee=hip+d*.424-Y*.054
            ankle=knee-Y*.412
            foot=Matrix.Rotation(s*theta,3,'Y')
            pad=knee+foot@D*(.108 if i==35 else -.089)
            m=bone('Lever'+side,pad,foot)
            if m:
                m.box('pad',O,.052,.192,.19)
                m.box('steel',-Y*.218,.039,.39,.053)
                m.box('edge',ankle-pad-Y*.08+foot@Z*.058,.2,.032,.305)
            line('Pivot'+side,V(0,.19,0),pad-Y*.36,.032,'steel')
        if knee is None:knee=ik(hip,ankle,.432,.412,pole)
        def segment(name,p,q,l,x=X):
            bone(name+side,p,frame(q-p,x),(q-p).length/l)
        segment('Thigh',hip,knee,.432,foot@X if i in (34,35) else X)
        segment('Shin',knee,ankle,.412,foot@X if i in (34,35) else X)
        bone('Foot'+side,ankle,foot)
        shoulder=S+D*.196
        hand=shoulder+D*.091-.618*U+.054*F
        axis=Z
        elbow=None
        pole=-F
        db=False
        flat=False
        if i==1:hand=S+.236*F+.043*U+D*.042;pole=D*.32-U
        if i==2:hand=S+.046*U-.115*F+D*.408;axis=X;pole=-U-F*.31
        if i==3:hand=shoulder+.63*F+D*.01;pole=-U
        if press:
            off=.374 if i!=6 else .291
            if i in (7,10):hand=S+Y*(.174+.432*t)+Z*(.133-.118*t)+D*.37
            else:
                hand=S+Y*(.205+.425*t)+Z*(.142-.122*t)+D*(off-(off-.193)*t)
                db=True
            axis=Z if i==6 else X
            pole=D*(.46 if i==6 else 1)+Z*.86-Y*.56
        if i==8:
            hand=D*.196+V(0,.026,-.81+1.31*sin(radians(plank)))
            if t<1e-8:elbow=shoulder-.31*Y
            flat=True;pole=D*.62-Z
        if i in (11,12):
            if s<0:hand=V(-.196,.456,.383);flat=True;pole=-Z
            else:
                hand=shoulder+D*.083+V(0,-.626+.426*t,-.325*t)
                db=True;pole=Y-Z*.41
        if i==13:
            hand=grip+D*.084
            pole=D*.21-Y-Z
            line('Handle'+side,hook,hand-.044*Z,.017,'chrome')
            axis=unit(hook-hand)
        if i in (14,15):
            hand=(V(0,2.16,0) if i==14 else grip)+D*.423
            axis=X;pole=D*.77-Y-Z*.37
        if i in (16,17,32):
            hand=grip+D*(.294 if i==17 else .243)
            axis=Z if i==17 else X
            db=i==17;elbow=shoulder.lerp(hand,.49)
        if i in (18,34,35):
            hand=H+D*.306+V(0,.016,-.038)
            if rack:
                rack.rod('edge',hand-Z*.098,hand+Z*.106,.016)
                rack.rod('steel',hand-Z*.098,hand-Z*.098-Y*.267,.024)
                rack.rod('steel',hand-Z*.098-Y*.267,V(0,.321,-.136),.024)
        if i in (19,20):
            hand=(grip+D*.316 if i==20 else shoulder+D*(.224-.205*t)+V(0,.128+.501*t,.117-.08*t))
            axis=X;db=i==19;pole=D*.53-Y+Z*.64
        if i==21:
            theta=radians(10+78*t)
            elbow=shoulder+.31*(sin(theta)*D-cos(theta)*Y)
            hand=elbow+.31*(sin(theta-.135)*D-cos(theta-.135)*Y)+.071*Z
            axis=Z;db=True
        if i in (23,25):
            theta=radians(9+121*t)
            elbow=shoulder+.066*D-.303*Y+.024*Z
            hand=elbow-.318*cos(theta)*Y+.318*sin(theta)*Z
            axis=X if i==23 else Z*cos(theta)-Y*sin(theta)
            db=True
        if i in (24,26,27):
            hand=grip+D*(.214 if i!=27 else .082+.155*t)
            elbow=shoulder-.306*Y+.111*Z
            axis=X
            if i==27:
                axis=unit(hook-hand)
                line('Handle'+side,hand-axis*.047,hook,.021,'steel')
                m=bone('Stop'+side,hand-axis*.052)
                if m:m.oval('edge',O,.034,.034,.034)
        if i==28:
            hand=grip+D*.051
            elbow=shoulder+.303*Y-.059*Z-D*.043
            axis=Y
        if i==30:hand=H+.144*F+D*.24;axis=X;pole=D-Y
        if i==31:hand=shoulder-.11*U+.193*F-D*.266;pole=-U+D*.56+F*.4
        if i==33:
            elbow=V(.177*s,.65,.218)
            wrist=V(.19*s,.632,.486)
            theta=radians(-36+85*t)
            hand=wrist+.078*(cos(theta)*Z+sin(theta)*Y)
            axis=X;db=True
        if elbow is None:elbow=ik(shoulder,hand,.31,.324,pole)
        # orient the upper arm so the biceps faces the elbow crease
        direction=unit((hand if i in (7,10,15) else elbow)-shoulder)
        across=unit(direction.cross(pole))
        if abs(direction.dot(unit(pole)))>.999:across=X
        segment('UpperArm',shoulder,elbow,.31,across)
        segment('Forearm',elbow,wrist if i==33 else hand-.055*unit(hand-elbow),.269)
        bone('Hand'+side,hand,I if flat else grip_frame(axis))
        if db:dumb('Load'+side,hand,axis)
    return M
