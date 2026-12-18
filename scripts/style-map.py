import numpy as np,cv2,sys
src=cv2.cvtColor(cv2.imread('osm.png'),cv2.COLOR_BGR2RGB)
big=cv2.resize(src,(2048,2048),interpolation=cv2.INTER_CUBIC)
# prototypes: (rgb, class)
P=[((170,211,223),'water'),((181,208,208),'water'),
((200,250,204),'green'),((205,235,176),'green'),((222,246,192),'green'),((173,209,158),'green'),((170,224,203),'green'),((200,215,171),'green'),((223,252,226),'green'),((185,226,199),'green'),
((255,255,255),'road'),((252,214,164),'major'),((247,250,191),'major'),((249,178,156),'major'),((232,146,162),'major'),
((217,208,201),'bldg'),((196,182,171),'bldg'),
((224,223,223),'land'),((242,239,233),'land'),((235,219,232),'land'),((242,218,217),'land'),((255,214,209),'land'),((238,236,224),'land'),((241,238,232),'land'),
((255,255,229),'school')]
OUT={'water':(124,196,190),'green':(186,217,158),'road':(255,255,255),'major':(255,214,190),'bldg':(236,223,206),'land':(247,240,230),'school':(248,236,203)}
cl=sorted(set(c for _,c in P))
pr=np.array([p for p,_ in P],np.float32);lab=[c for _,c in P]
def classify(img):
    f=img.reshape(-1,3).astype(np.float32)
    d=((f[:,None,:]-pr[None])**2).sum(-1)
    i=d.argmin(1);m=d.min(1)
    return i.reshape(img.shape[:2]),m.reshape(img.shape[:2])
i,m=classify(big)
bad=(m>32**2).astype(np.uint8)*255
bad=cv2.dilate(bad,np.ones((3,3),np.uint8))
fix=cv2.inpaint(big,bad,5,cv2.INPAINT_TELEA)
i,m=classify(fix)
out=np.zeros_like(big)
for k,c in enumerate(lab): out[i==k]=OUT[c]
out=cv2.medianBlur(out,5)
cv2.imwrite('styled.png',cv2.cvtColor(out,cv2.COLOR_RGB2BGR))
cv2.imwrite('styled_prev.jpg',cv2.cvtColor(cv2.resize(out,(1024,1024),interpolation=cv2.INTER_AREA),cv2.COLOR_RGB2BGR))
