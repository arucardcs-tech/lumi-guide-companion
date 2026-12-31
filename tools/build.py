import yaml,re,os,glob,collections
R=os.environ.get('RATHENA','rathena')+'/'
L=yaml.CSafeLoader
def body(p): return yaml.load(open(R+p,encoding='utf-8',errors='replace'),Loader=L).get('Body') or []
items={}
for f in ['usable','equip','etc']:
    for e in body(f'db/re/item_db_{f}.yml'): items[e['Id']]=e
mobs={e['Id']:e for e in body('db/re/mob_db.yml')}
aeg={e['AegisName'].lower():i for i,e in items.items()}
MOBAEG={e['AegisName'].lower():i for i,e in mobs.items()}
files=[]
for c in glob.glob(R+'npc/re/scripts_*.conf')+glob.glob(R+'npc/scripts_*.conf'):
    if 'custom' in c or 'test' in c: continue
    for l in open(c,errors='replace'):
        m=re.match(r'\s*npc:\s*(\S+)',l)
        if m and os.path.exists(R+m.group(1)): files.append(m.group(1))
spawn=collections.defaultdict(lambda:collections.Counter()); shops={}
for f in set(files):
    for l in open(R+f,errors='replace'):
        p=l.rstrip('\n').split('\t')
        if len(p)<4 or l.startswith('//'): continue
        mp=p[0].split(',')
        if p[1].startswith(('monster','boss_monster')):
            try:
                a=p[3].split(','); mid=int(a[0]) if a[0].isdigit() else MOBAEG.get(a[0].lower(),0); n=int(a[1])
                if mid in mobs: spawn[mp[0]][mid]+=n
            except (ValueError, IndexError): pass
        elif p[1]=='shop' and mp[0]!='-':
            for t in p[3].split(',')[1:]:
                try: i,price=t.split(':')[:2]; i=int(i)
                except ValueError: continue
                pr=int(price)
                if pr<0: pr=items.get(i,{}).get('Buy',0)
                town=mp[0]
                key=(0 if town.startswith(('prontera','prt_','izlude','geffen','payon','moroc','morocc','alberta','aldeba')) else 1, pr)
                if i not in shops or key<shops[i][0]: shops[i]=(key,f"{town} {mp[1]},{mp[2]}",pr,town,int(mp[1]),int(mp[2]))
SKIP=('job','que_','gvg','pvp','guild','arena','new_','int_','iz_int','bat_','force_','ordeal_','z_agit')
def okmap(m): return '@' not in m and not m.startswith(SKIP)
total=collections.defaultdict(collections.Counter)
for m,c in spawn.items():
    if okmap(m):
        for mid,n in c.items(): total[mid][m]+=n
drops=collections.defaultdict(list)
for mid,m in mobs.items():
    if mid not in total or m.get('Class')=='Boss' or (m.get('Modes') or {}).get('Mvp') or m.get('MvpExp'): continue
    for d in m.get('Drops') or []:
        i=aeg.get(str(d['Item']).lower())
        if i: drops[i].append((d['Rate']/100.0,mid))
def name(i): return items[i]['Name']
def q(s): return s.replace('\\','').replace('"',"'")

import zlib, json
def S(*a): return [(a[i],a[i+1]) for i in range(0,len(a),2)]
def one(*ids,n): return [(i,n) for i in ids]
cm=re.search(r'^prt_church,(\d+),(\d+),\d+\tscript',open(R+'npc/jobs/2-2/crusader.txt').read(),re.M)
jobs={
'knight':('Knight','prt_in',88,101,[('Set A',one(1040,7006,931,1057,903,1028,n=5)),('Set B',one(1042,950,1032,966,7031,946,n=5))],"Sir Andrew gives you A or B at random."),
'wizard':('Wizard','gef_tower',111,37,[('Gemstones',one(715,716,717,n=10)),('Crystals',one(990,991,992,993,n=5))],"The Guildsman tells you which set."),
'hunter':('Hunter','hu_in01',386,373,[(f'Set {k+1}',v) for k,v in enumerate([S(7030,5,1019,5,509,3),S(925,3,932,5,511,3),S(937,3,919,3,507,5),S(1021,3,7032,3,914,10),S(935,9,955,9,508,9),S(913,3,938,1,948,1),S(1027,2,942,1,1026,1)])],"One random set. Some sets have a variant with a different item."),
'blacksmith':('Blacksmith','ein_in01',18,28,[(f'Set {k+1}',v) for k,v in enumerate([S(999,1,930,1,717,2,1610,1),S(1001,2,932,1,912,1,1219,1),S(1003,1,935,2,990,2,1119,1),S(1002,1,2212,1,717,2,1713,1),S(998,1,511,1,919,2,1122,1)])],"One random set."),
'assassin':('Assassin','in_moc_16',19,33,[],"No materials to farm: it is a series of tests."),
'priest':('Priest','prt_church',16,41,[],"No materials: partner check, exorcism and trials."),
'crusader':('Crusader','prt_church',int(cm.group(1)) if cm else 0,int(cm.group(2)) if cm else 0,[('Set A',one(957,959,1099,901,n=10)),('Set B',one(932,1043,1098,1094,n=10)),('Set C',one(958,930,1041,1062,n=10))],"One random set."),
'monk':('Monk','prt_monk',59,247,[('Set A',S(938,5,1055,10,511,20)),('Set B',S(942,20,1002,5,510,3)),('Set C',S(7053,5,509,10,508,10)),('Set D',S(913,10,948,5,7033,20)),('Set E',S(1027,5,1025,20,1042,10))],"One random set."),
'sage':('Sage','yuno_in02',38,61,[('Set A (+30,000z)',S(916,50,914,50,1002,25)),('Set B (+30,000z)',S(705,50,949,50,1024,25)),('Set C (+30,000z)',S(916,50,914,50,705,50,949,50)),('Other route (+70,000z)',S(1006,1,1007,1))],"Entrance requirements. Later tests ask for more small items."),
'rogue':('Rogue','moc_ruins',86,103,[('Test set A',S(510,6,932,10,957,10,958,10)),('Test set B',S(511,10,910,10,926,10,964,10)),('Test set C',S(508,10,948,10,935,10,940,10)),('Long list (+10,000z)',one(915,713,1002,953,507,919,715,913,904,942,528,914,705,916,917,908,945,n=5))],"Your entry test score decides which you get."),
'alchemist':('Alchemist','alde_alche',27,185,[('Entry',S(1006,1,1005,1)),('Option A',S(657,7)),('Option B',S(612,100)),('Option C',S(1752,7500))],"Bring Entry first; Parmy then asks for one option."),
'bard':('Bard','comodo',226,123,[('Strings material (one kind)',S(1019,60))],"Male Archer. You will also be asked for one flower or herb; wait to hear which."),
'dancer':('Dancer','comodo',180,153,[],"Female Archer. A dance test, no materials."),
}
first={'swordman':('Swordman','izlude_in',74,172),'mage':('Mage','geffen_in',164,124),'archer':('Archer','payon_in02',64,71),'acolyte':('Acolyte','prt_church',184,41),'merchant':('Merchant','alberta_in',53,43),'thief':('Thief','moc_prydb1',42,133)}
second={'swordman':['knight','crusader'],'mage':['wizard','sage'],'archer':['hunter','bard','dancer'],'acolyte':['priest','monk'],'merchant':['blacksmith','alchemist'],'thief':['assassin','rogue']}
CONST=lambda k:'Job_'+k.capitalize()

# 0.5.0: extended, transcendent and third jobs
GEN=('Start','Needs Job 40 and no unused skill points. Bring the materials, then pass the guild tests.')
REQ={}; PAGE={}
GROUPS={'Second':list(jobs)}
def add(group,key,disp,m,x,y,req,mats=(),note='',page=None):
    sets=[('This quest may ask for',list(mats))] if mats else []
    jobs[key]=(disp,m,x,y,sets,note); REQ[key]=req
    PAGE[key]=page or disp.replace(' ','_')
    GROUPS.setdefault(group,[]).append(key)
F=lambda *a: list(zip(a[::2],a[1::2]))
for k,(d,m,x,y) in first.items(): add('First',k,d,m,x,y,'Novice at Job 10. No items in renewal.')
E='Novice at Job 10.'
add('Extended','taekwon','Taekwon','payon_in01',62,10,E)
add('Extended','gunslinger','Gunslinger','que_ng',152,167,E,F(912,3,914,3,1019,1,935,10,511,3,1013,3,519,1),'Master Miller asks for some of these.')
add('Extended','ninja','Ninja','alberta',30,65,E,F(7053,5,1010,1),'Talk to Akagi.')
add('Extended','supernovice','Super Novice','aldeba_in',223,167,'Novice at Base 45.',F(938,30,907,30),'Talk to Tzerero.')
add('Extended','stargladiator','Star Gladiator','payon',215,102,'Taekwon at Job 40.',mats=F(994,1,995,1,996,1,997,1,1000,1,1001,1),note='Moohyun asks for only some of these.')
add('Extended','soullinker','Soul Linker','morocc_in',174,30,'Taekwon at Job 40.',F(732,1,929,1,748,1),page='Soul_Linker')
T='Base 99, Job 70, no unused skill points.'
add('Extended','rebellion','Rebellion','moc_fild12',261,318,'Gunslinger: '+T)
add('Extended','kagerou','Kagerou / Oboro','que_ng',28,156,'Ninja: '+T,note='Male becomes Kagerou, female Oboro.',page='Kagerou')
add('Extended','expandedsn','Expanded Super Novice','beach_dun2',119,92,'Super Novice at Base 99, Job 99.',page='Super_Novice')
for k,d,x,y in [('lordknight','Lord Knight',44,39),('highpriest','High Priest',44,42),('highwizard','High Wizard',44,47),('whitesmith','Whitesmith',44,50),('sniper','Sniper',44,55),('assassincross','Assassin Cross',44,58),('paladin','Paladin',53,39),('champion','Champion',53,42),('professor','Professor',53,47),('creator','Creator',53,50),('clown','Clown',53,54),('gypsy','Gypsy',53,56),('stalker','Stalker',53,58)]:
    add('Transcendent',k,d,'valkyrie',x,y,'High first class at Job 40+, inside Valhalla. No items.')
T3='Base 99, Job 50+, from second or transcendent second class.'
for k,d,m,x,y,mats,note in [
 ('runeknight','Rune Knight','prt_in',162,24,(),''),
 ('warlock','Warlock','spl_in02',80,108,F(732,1),''),
 ('ranger','Ranger','tur_dun01',156,36,F(7064,1),''),
 ('mechanic','Mechanic','yuno',129,156,(),''),
 ('archbishop','Arch Bishop','prt_church',103,88,(),''),
 ('guillotinecross','Guillotine Cross','que_job01',75,96,(),''),
 ('royalguard','Royal Guard','prt_cas',172,275,F(7097,100),'Burning Hearts are one of the possible tasks.'),
 ('sorcerer','Sorcerer','gef_tower',102,34,F(990,3,991,3,992,3,993,3),''),
 ('genetic','Genetic','alde_alche',35,186,(),''),
 ('minstrel','Minstrel','alberta',196,133,(),'Male Bard or Clown.'),
 ('wanderer','Wanderer','xmas',162,209,(),'Female Dancer or Gypsy.'),
 ('sura','Sura','ve_in',237,125,(),''),
 ('shadowchaser','Shadow Chaser','morocc',156,70,(),'')]:
    add('Third',k,d,m,x,y,T3,mats,note)

# ---- quest stages for every job, read from the job scripts themselves
QUESTS=[ # key, script, variable, "this quest applies" condition
 ('swordman',None,None,None),
 ('taekwon','1-1e/taekwon','TK_Q','BaseJob == Job_Novice'),('gunslinger','1-1e/gunslinger','GUNS_Q','BaseJob == Job_Novice'),('ninja','1-1e/ninja','NINJ_Q','BaseJob == Job_Novice'),
 ('knight','2-1/knight','KNIGHT_Q','Class == Job_Swordman || Class == Job_Swordman_High'),('crusader','2-2/crusader','CRUS_Q','Class == Job_Swordman || Class == Job_Swordman_High'),
 ('wizard','2-1/wizard','WIZ_Q','BaseJob == Job_Mage && BaseClass == Job_Mage'),('sage','2-2/sage','SAGE_Q','BaseJob == Job_Mage'),
 ('hunter','2-1/hunter','HNTR_Q','BaseJob == Job_Archer'),('bard','2-2/bard','BARD_Q','BaseJob == Job_Archer && Sex == SEX_MALE'),('dancer','2-2/dancer','DANC_Q','BaseJob == Job_Archer && Sex == SEX_FEMALE'),
 ('priest','2-1/priest','PRIEST_Q','BaseJob == Job_Acolyte'),('monk','2-2/monk','MONK_Q','BaseJob == Job_Acolyte'),
 ('blacksmith','2-1/blacksmith','BSMITH_Q','BaseJob == Job_Merchant'),('alchemist','2-2/alchemist','ALCH_Q','BaseJob == Job_Merchant'),
 ('assassin','2-1/assassin','ASSIN_Q','BaseJob == Job_Thief'),('rogue','2-2/rogue','ROGUE_Q','BaseJob == Job_Thief'),
 ('stargladiator','2-1e/StarGladiator','STGL_Q','Class == Job_Taekwon'),('soullinker','2-2e/SoulLinker','SOUL_Q','Class == Job_Taekwon'),
 ('kagerou','2e/kagerou_oboro','job_kagero','Class == Job_Ninja'),
 ('warlock','3-1/warlock','job_wl','BaseJob == Job_Wizard'),
 ('runeknight','3-1/rune_knight','job_rune_edq','BaseJob == Job_Knight'),('mechanic','3-1/mechanic','job__mechanic','BaseJob == Job_Blacksmith'),
 ('ranger','3-1/ranger','job_ranger01','BaseJob == Job_Hunter'),('archbishop','3-1/archbishop','job_arch','BaseJob == Job_Priest'),
 ('guillotinecross','3-1/guillotine_cross','job_3rd_gc','BaseJob == Job_Assassin'),
 ('royalguard','3-2/royal_guard','job_royal','BaseJob == Job_Crusader'),('sorcerer','3-2/sorcerer','job_soc','BaseJob == Job_Sage'),
 ('genetic','3-2/genetic','job_gen','BaseJob == Job_Alchemist'),('minstrel','3-2/minstrel','job_min','BaseJob == Job_Bard'),('wanderer','3-2/wanderer','job_wan','BaseJob == Job_Dancer'),
 ('sura','3-2/sura','job_shu','BaseJob == Job_Monk'),('shadowchaser','3-2/shadow_chaser','job_sha','BaseJob == Job_Rogue')]
QUESTS=[q_ for q_ in QUESTS if q_[1]]
def brace(t,i):
    d=0
    for j in range(i,len(t)):
        if t[j]=='{': d+=1
        elif t[j]=='}':
            d-=1
            if d==0: return t[i:j+1]
    return t[i:]
def branches(body,var):
    for m in re.finditer(r'\bif\s*\(',body):
        d=0
        for j in range(m.end()-1,len(body)):
            d+={'(':1,')':-1}.get(body[j],0)
            if d==0: break
        cond=body[m.end():j]
        cmps=re.findall(rf'\b{var}\s*(==|>=|<=|<|>)\s*(\d+)',cond)
        if not cmps: continue
        rest=body[j+1:].lstrip()
        br=brace(rest,0) if rest.startswith('{') else rest.split(';')[0]+';'
        ops={'==':lambda a,b:a==b,'>=':lambda a,b:a>=b,'<=':lambda a,b:a<=b,'<':lambda a,b:a<b,'>':lambda a,b:a>b}
        join=any if '||' in cond else all
        yield (lambda n,c=cmps,jn=join: jn(ops[o](n,int(v)) for o,v in c)), br
    for m in re.finditer(rf'\bswitch\s*\(\s*{var}\s*\)\s*\{{',body):
        blk=brace(body,m.end()-1)
        parts=re.split(r'\bcase\s+(\d+)\s*:',blk)
        for v,br in zip(parts[1::2],parts[2::2]): yield (lambda n,v=int(v): n==v), br
def stages(path,var,first=1):
    cands=[R+path] if path.endswith('.txt') else [R+p+path+'.txt' for p in ('npc/re/jobs/','npc/jobs/') if os.path.exists(R+p+path+'.txt')]
    f=max(cands,key=lambda c_:len(re.findall(rf'\b{var}\b',open(c_,errors='replace').read())))
    t=re.sub(r'//[^\n]*','',open(f,errors='replace').read())
    t=re.sub(r'"(?:\\.|[^"\\\n])*"',lambda g:g[0] if len(g[0])<3 else '""',t)
    heads=list(re.finditer(r'^([\w@]+),(\d+),(\d+),\d+\t(?:script)\t([^\t\n]+)\t[^\n{]*\{',t,re.M))
    npcs=[(h[1],int(h[2]),int(h[3]),h[4].split('#')[0].strip(),brace(t,h.end()-1)) for h in heads]
    # floating scripts stand where their duplicates are placed
    placed={}
    for d_ in re.finditer(r'^([\w@]+),(\d+),(\d+),\d+\tduplicate\(([^)]+)\)\t([^\t\n]+)',t,re.M):
        placed.setdefault(d_[4],(d_[1],int(d_[2]),int(d_[3]),d_[5].split('#')[0].strip()))
    floating=[(h[1],brace(t,h.end()-1)) for h in re.finditer(r'^-\tscript\t([^\t\n]+)\t[^\n{]*\{',t,re.M)]
    npcs+=[(*placed[nm_],body_) for nm_,body_ in floating if nm_ in placed]
    sets=[int(v) for v in re.findall(rf'\b{var}\s*(?:=(?!=)|,)\s*(\d+)\s*;',t)]
    out={}
    for n in range(first,min(max(sets or [0]),200)+1):
        good=[];weak=[]
        for mp,x,y,name,body in npcs:
            if mp=='-' or not name: continue
            for test,br in branches(body,var):
                if not test(n): continue
                nxt=[int(v) for v in re.findall(rf'\b{var}\s*(?:=(?!=)|,)\s*(\d+)\s*;',br)]
                need=[]
                for tok in re.findall(r'(?:delitem|countitem)\s*\(?\s*(\w+)',br):
                    i=int(tok) if tok.isdigit() else aeg.get(tok.lower())
                    if i in items and (i in shops or i in drops) and i not in need: need.append(i)
                e=(mp,x,y,name,need[:4])
                if any(v>n for v in nxt): good.append(e)
                elif nxt: weak.append(e)
        pick=[];seen=set()
        for e in good or weak:
            if e[:3] not in seen: seen.add(e[:3]); pick.append(e)
        if pick: out[n]=pick[:2]
    return out

#MAIN
# ---------------------------------------------------------------- output
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
VERSION=json.load(open(ROOT+'mod.json'))['version']
CELL={}
for f in sorted(set(files)):
    for l in open(R+f,errors='replace'):
        p=l.rstrip('\n').split('\t')
        if len(p)>3 and not l.startswith('//') and p[1] in ('warp','warp2'):
            a=p[3].split(',')
            if len(a)>=5: CELL.setdefault(a[2],(int(a[3]),int(a[4])))
for f in sorted(set(files)):
    for l in open(R+f,errors='replace'):
        p=l.split('\t'); a=p[0].split(',')
        if len(p)>2 and not l.startswith('//') and p[1]=='script' and len(a)>=3 and a[0]!='-': CELL.setdefault(a[0],(int(a[1]),int(a[2])))

# ---- places: everything that can be tracked. Each has VARIANTS quest ids, so a hidden one can be re-added.
VARIANTS=6
PLACES={}
def place(label,m,x=0,y=0):
    if m.startswith(('que_','job')): return -1
    if not x: x,y=CELL.get(m,(0,0))
    if not x: return -1
    k=f'{m},{x},{y}'
    if k not in PLACES:
        base=7300000+(zlib.crc32(k.encode())%20000)*10
        while base in [v[0] for v in PLACES.values()]: base+=10
        PLACES[k]=(base,label,m,x,y)
    return PLACES[k][0]

def sell(i): e=items[i]; return e.get('Sell', e.get('Buy',0)//2)
TYPE={'Etc':0,'Healing':1,'Usable':2,'Weapon':3,'Armor':3,'Card':4}
MAPS={}; MOBS={}; SPAWN=[]; DROPS={}
for m in sorted(spawn):
    if not okmap(m): continue
    for i,n in spawn[m].items():
        mm=mobs[i]
        if m not in MAPS: MAPS[m]=place(m,m)
        boss=2 if mm.get('MvpExp') or (mm.get('Modes') or {}).get('Mvp') else 1 if mm.get('Class')=='Boss' else 0
        MOBS[i]=[mm['Name'],mm.get('Level',1),mm.get('Hp',1),mm.get('BaseExp',0),mm.get('JobExp',0),boss]
        SPAWN.append([i,m,n])
        out=[]
        for d in mm.get('Drops') or []:
            it=aeg.get(str(d['Item']).lower())
            if it and items[it].get('Type','Etc') in TYPE: out.append([it,d['Rate'],sell(it),TYPE[items[it].get('Type','Etc')]])
        DROPS[i]=out
def hbar(l):
    h=sorted(v[2] for v in MOBS.values() if abs(v[1]-l)<=3 and not v[5])
    return h[len(h)//2] if h else 200000
for v in MOBS.values(): v.append(round(2+4*v[2]/hbar(v[1]),2))   # relative kill time

# ---- jobs
# iRO class names (irowiki.org/wiki/Classes); the server scripts use other regions' names
IRO={'professor':'Scholar','whitesmith':'Mastersmith','creator':'Biochemist','clown':'Minstrel','minstrel':'Maestro','genetic':'Geneticist','taekwon':'TaeKwon Kid','stargladiator':'TaeKwon Master','rebellion':'Rebel'}
for k,n_ in IRO.items():
    jobs[k]=(n_,*jobs[k][1:]); PAGE[k]=n_.replace(' ','_')
    REQ[k]=REQ.get(k,'').replace('Clown','Minstrel').replace('Taekwon','TaeKwon Kid')
for k,v in list(jobs.items()):
    jobs[k]=(v[0],v[1],v[2],v[3],v[4],v[5].replace('Clown','Minstrel'))
REQ['soullinker']=REQ['soullinker'].replace('Taekwon','TaeKwon Kid')
def sources(i):
    out=[]
    if i in shops:
        t,x,y=shops[i][3:6]; out.append([f'Buy at {t} ({shops[i][2]}z)',place(t+' shop',t,x,y)])
    else:
        for r,mid in sorted(drops.get(i,[]),key=lambda d:-d[0]*min(sum(total[d[1]].values()),300))[:3]:
            mp,n=total[mid].most_common(1)[0]
            out.append([f'{mobs[mid]["Name"]} Lv{mobs[mid]["Level"]} on {mp} ({n} spawns)',place(mp,mp)])
    return out
STG={key:(var,stages(path,var)) for key,path,var,cond in QUESTS}
JOBS={}; SRC={}
group={k:g for g,l in GROUPS.items() for k in l}
for k,(disp,m,x,y,sets,note) in jobs.items():
    need=sorted({i for _,l in sets for i,_ in l})
    for i in need: SRC[i]=sources(i)
    st={}
    if k in STG:
        for n,l in STG[k][1].items():
            st[n]=[[who,f'{mp} {sx},{sy}',place(f'{who} ({disp})',mp,sx,sy),it] for mp,sx,sy,who,it in l]
    url=f'irowiki.org/wiki/{PAGE[k]}' if k in PAGE else f'irowiki.org/wiki/{disp.replace(" ","_")}_Job_Change_Guide'
    JOBS[k]={'name':disp,'group':group.get(k,'Second'),'req':REQ.get(k,'Job 40, no unused skill points.'),'note':note,'where':f'{m} {x},{y}' if x else m,
             'place':place(disp+' quest',m,x,y),'sets':[[t,l] for t,l in sets],'need':need,'stages':st,'wiki':url}

# ---- leveling boards
wse=open(os.environ.get('WSE','world-sync-extras')+'/npc/when/bounty_boards/bounty_boards.txt').read()
BOARDS=[]
BOARDNPC=[]
for m,x,y,npcname,town,lo,hi,l in re.findall(r'^(\w+),(\d+),(\d+),\d+\tscript\t(Bounty Board [\d-]+#\w+)\t[^\n]*\n\s*callfunc "F_IQ_Bounty", "([^"]+)", (\d+), (\d+), "([^"]+)"',wse,re.M):
    BOARDS.append([town,int(lo),int(hi),place(f'{town} board {lo}-{hi}',m,int(x),int(y)),[int(t.split(':')[1]) for t in l.split(',')],0,len(BOARDNPC)])
    BOARDNPC.append(npcname)
for f in glob.glob(R+'npc/re/quests/eden/*.txt'):
    t=open(f,errors='replace').read()
    for pat in (r'(\d+)-(\d+) Mission Board',r'Mission \[(\d+) - (\d+)\]'):
        for x,y,lo,hi in re.findall(r'^moc_para01,(\d+),(\d+),\d+\tscript\t'+pat,t,re.M):
            BOARDS.append(['Eden Group',int(lo),int(hi),place(f'Eden {lo}-{hi} board','moc_para01',int(x),int(y)),[],1,-1])

# ---- gear sold in shops, and every card
GEAR=[]
for i,v in shops.items():
    e=items.get(i)
    if not e or e.get('Type') not in ('Weapon','Armor') or 'Classes' in e: continue
    t,x,y=v[3:6]
    slot='Weapon' if e['Type']=='Weapon' else next((n for n in ('Armor','Left_Hand','Garment','Shoes','Head_Top','Head_Mid','Head_Low','Right_Accessory','Left_Accessory','Both_Accessory') if (e.get('Locations') or {}).get(n)),'Other')
    GEAR.append({'id':i,'slot':slot,'type':e.get('SubType',''),'lv':e.get('EquipLevelMin',0),'jobs':[j for j,ok in (e.get('Jobs') or {'All':True}).items() if ok],
                 'atk':e.get('Attack',0),'matk':e.get('MagicAttack',0),'def':e.get('Defense',0),'price':v[2],'town':t,'place':place(t+' shop',t,x,y),'gender':e.get('Gender','Both')})
CARDS=[[i,sorted(k for k,on in (e.get('Locations') or {}).items() if on)] for i,e in items.items() if e.get('Type')=='Card' and any(d[0]==i for l in DROPS.values() for d in l)]
WTYPES={'Novice':['Dagger'],'Swordman':['1hSword','2hSword'],'Knight':['2hSpear','2hSword','1hSword'],'Crusader':['1hSpear','1hSword'],'Mage':['Staff','2hStaff','Dagger'],'Wizard':['Staff','2hStaff'],'Sage':['Book','Staff'],'Archer':['Bow'],'Hunter':['Bow'],'Bard':['Musical','Bow'],'Dancer':['Whip','Bow'],'Acolyte':['Mace','Staff'],'Priest':['Mace','Staff','Book'],'Monk':['Knuckle','Mace'],'Merchant':['1hAxe','2hAxe','Mace'],'Blacksmith':['1hAxe','2hAxe','Mace'],'Alchemist':['1hAxe','1hSword','Mace'],'Thief':['Dagger'],'Assassin':['Katar','Dagger'],'Rogue':['Dagger','1hSword','Bow']}

table=open(os.environ.get('ROBROWSER','roBrowserLegacy')+'/src/DB/Monsters/MonsterTable.js',encoding='utf-8',errors='replace').read()
names_={int(i):n for i,n in re.findall(r"^\s*(\d+)\s*:\s*'([^']+)'",table,re.M)}
SPRITES={i:names_[i] for i in MOBS if i in names_}
print('sprites',len(SPRITES),'of',len(MOBS))
# every NPC that sells for zeny: placed shops, their copies, market shops, and NPCs whose script opens a shop
goods_of={}; npcs=[]; scripts={}; copies=[]
for f in sorted(set(files)):
    t=open(R+f,errors='replace').read()
    for l in t.split('\n'):
        p=l.split('\t')
        if len(p)<3 or l.startswith('//'): continue
        if p[1] in ('shop','marketshop') and len(p)>3:
            goods=[]
            for g in p[3].split(',')[1:]:
                try: i,price=(int(v) for v in g.split(':')[:2])
                except ValueError: continue
                if i in items: goods.append([i,price if price>=0 else items[i].get('Buy',0),TYPE.get(items[i].get('Type','Etc'),0)])
            goods_of[p[2]]=goods
            npcs.append((p[0],p[2],p[2]))
        elif p[1].startswith('duplicate('): copies.append((p[0],p[1][10:p[1].rindex(')')],p[2]))
    code=re.sub(r'//[^\n]*','',t)
    for m in re.finditer(r'^([^\t\n]+)\tscript\t([^\t\n]+)\t[^\n]*\n(.*?)^\}',code,re.M|re.S):
        opens=re.findall(r'\bcallshop\s*\(?\s*"([^"]+)"',m[3])
        if opens:
            key=m[2].split('::')[-1] if '::' in m[2] else m[2]
            scripts[key]=opens; npcs.append((m[1],m[2],key))
for where,source,name_ in copies:
    key=source if source in goods_of or source in scripts else None
    if key: npcs.append((where,name_,key))
SHOPS=[]; seen_=set()
for where,name_,key in npcs:
    a=where.split(',')
    if a[0]=='-' or len(a)<3: continue
    who=name_.split('#')[0].split('::')[0].strip()
    if not who or a[0].startswith(('job','que_')) or re.match(r'izlude_[abcd]',a[0]): continue
    goods=goods_of.get(key) or [g for n_ in scripts.get(key,[]) for g in goods_of.get(n_,[])]
    goods=list({g[0]:g for g in goods}.values())
    x,y=int(a[1]),int(a[2])
    k=(who,a[0],x,y)
    if goods and k not in seen_:
        seen_.add(k); SHOPS.append([who,a[0],x,y,place(a[0]+' shop',a[0],x,y),goods])
# indoor maps count as part of the town whose doors lead to them
TOWNS=['prontera','izlude','geffen','payon','morocc','alberta','aldebaran','comodo','yuno','amatsu','gonryun','ayothaya','einbroch','einbech','lighthalzen','rachel','veins','hugel','louyang','niflheim','umbala','xmas','moscovia','brasilis','dewata','malangdo','malaya','eclage','mora','mid_camp','manuk','splendide','dicastes01','jawaii','lutie','harboro1','lasagna']
AREA={'prt_in':'prontera','prt_church':'prontera','prt_castle':'prontera','izlude_in':'izlude','geffen_in':'geffen','payon_in01':'payon','payon_in02':'payon','payon_in03':'payon','pay_arche':'payon','morocc_in':'morocc','alberta_in':'alberta','aldeba_in':'aldebaran'}
DOORS=collections.defaultdict(set)
for f in sorted(set(files)):
    for l in open(R+f,errors='replace'):
        p=l.rstrip('\n').split('\t')
        if len(p)>3 and not l.startswith('//') and p[1] in ('warp','warp2'):
            d=p[3].split(',')
            if len(d)>2: DOORS[p[0].split(',')[0]].add(d[2])
for town in TOWNS:
    edge=[town]
    for depth in range(2):
        edge=[d for m_ in edge for d in DOORS[m_] if d not in TOWNS and d not in spawn and d not in AREA]
        for d in edge: AREA[d]=town
print('areas',len(AREA),'izlude',sorted(k for k,v in AREA.items() if v=='izlude'),'shops there',sum(1 for x in SHOPS if AREA.get(x[1],x[1])=='izlude'))
REBIRTH=[['Donate 1,285,000z to Metheus Sylphe in the Juno library.',place('Metheus Sylphe','yuno_in02',88,164),'yuno_in02 88,164'],
         ['Read the Book of Ymir beside her.',place('Book of Ymir','yuno_in02',93,207),'yuno_in02 93,207'],
         ['Go to the Heart of Ymir. Store every item and all zeny first, and remove cart, falcon or mount.',place('Heart of Ymir','yuno_in05',49,43),'yuno_in05 49,43'],
         ['In Valhalla, spend all skill points and speak to the Valkyrie.',-1,'valkyrie 48,86']]
print('shops',len(SHOPS))
for i,v in MOBS.items():
    mm=mobs[i]
    v+= [mm.get('Race','Formless'), mm.get('Size','Small'), mm.get('Element','Neutral'), mm.get('ElementLevel',1)]
MVPS=[]
for f in sorted(set(files)):
    for l in open(R+f,errors='replace'):
        p=l.rstrip('\n').split('\t')
        if len(p)<4 or l.startswith('//') or p[1]!='boss_monster': continue
        a=p[3].split(','); m=p[0].split(',')[0]
        mid=int(a[0]) if a[0].isdigit() else MOBAEG.get(a[0].lower(),0)
        if mid not in mobs or not okmap(m) or MOBS.get(mid,[0]*6)[5]!=2 or any(x[0]==mid and x[1]==m for x in MVPS): continue
        d1=int(a[2]) if len(a)>2 else 0; d2=int(a[3]) if len(a)>3 else 0
        MVPS.append([mid,m,d1//1000,d2//1000,p[2].split(',')[0]])
print('mvps',len(MVPS))
# ---- story: the New World arc, in order. Variables, prerequisites and levels as the scripts check them.
EP1='npc/quests/quests_13_1.txt'; EP3='npc/re/quests/quests_dicastes.txt'
STORYDEF=[ # episode, title, script, variable, finished at, base level (0 = not stated), needs (index or None), note
 ('13.1','Onward to the New World',EP1,'ep13_ryu',100,70,None,'Opens the New World.'),
 ('13.1','New Surroundings',EP1,'ep13_newbs',100,70,0,''),
 ('13.1',"The Tripartite Union's Feud",EP1,'ep13_1_rhea',100,70,0,''),
 ('13.1','Report from the New World',EP1,'ep13_1_edq',101,70,0,''),
 ('13.2','Otherworld Language','npc/quests/quests_13_2.txt','ep13_2_rhea',100,70,3,'Opens once the report questline has started.'),
 ('13.3','Invitation to El Dicastes',EP3,'ep13_3_invite',6,0,0,'Starts with Guard Aello.'),
 ('13.3','Secrets of El Dicastes',EP3,'ep13_3_secret',24,0,5,'Listed after the invitation in story order.')]
STORY=[]
for ep,title,path,var,done,lv,needs,note in STORYDEF:
    st=stages(path,var,0)
    steps={n:[[who,f'{mp} {x},{y}',place(f'{who} (story)',mp,x,y)] for mp,x,y,who,_ in l] for n,l in st.items() if n<done}
    if 0 not in steps:   # the script starts these outside a numbered branch
        src=open(R+path,errors='replace').read()
        if var=='ep13_ryu': who='Recruiter for the Brave'; m_=re.search(r'^(\w+),(\d+),(\d+),\d+\tduplicate\(Recruiter for the Brave_\)',open(R+'npc/re/quests/quests_13_1.txt',errors='replace').read(),re.M)
        else: who='Inspector Doha'; m_=re.search(r'^(\w+),(\d+),(\d+),\d+\tscript\tInspector Doha',src,re.M)
        if m_: steps[0]=[[who,f'{m_[1]} {m_[2]},{m_[3]}',place(f'{who} (story)',m_[1],int(m_[2]),int(m_[3]))]]
    STORY.append({'ep':ep,'title':title,'var':var,'done':done,'level':lv,'needs':needs,'note':note,'steps':steps})
    print('story',title,'| start',steps.get(0,[['?','?']])[0][:2])
WARPS=collections.defaultdict(list)
for f in sorted(set(files)):
    for l in open(R+f,errors='replace'):
        p=l.rstrip('\n').split('\t')
        if len(p)>3 and not l.startswith('//') and p[1] in ('warp','warp2'):
            a=p[0].split(','); d=p[3].split(',')
            if a[0]!='-' and len(d)>2: WARPS[a[0]].append([int(a[1]),int(a[2]),d[2]])
PLACELIST={base:[m,x,y,label] for base,label,m,x,y in PLACES.values()}
keys_=open(os.environ.get('ROBROWSER','roBrowserLegacy')+'/src/Preferences/ShortCutControls.js',encoding='utf-8',errors='replace').read()
TAKEN=sorted({('Ctrl+' if c=='true' else '')+('Alt+' if a=='true' else '')+('Shift+' if s_=='true' else '')+(k or k2)
    for k,k2,a,c,s_ in re.findall(r"init:\s*\{\s*key:\s*KEYS(?:\.(\w+)|\[['\"]?(\w+)['\"]?\]),\s*alt:\s*(\w+),\s*ctrl:\s*(\w+),\s*shift:\s*(\w+)",keys_)})
print('client shortcuts',len(TAKEN))
# ---- Eden Group equipment, as npc/re/quests/eden/eden_quests.txt hands it out
EQ='npc/re/quests/eden/eden_quests.txt'
def spot(who,x,y,m='moc_para01'): return [who,f'{m} {x},{y}',place(f'{who} (Eden)',m,x,y)]
boya,michael=spot('Instructor Boya',25,35),spot('Administrator Michael',112,96)
suv={n:[spot(who,*[int(v) for v in mp.split(' ')[1].split(',')],m=mp.split(' ')[0]) for who,mp in [(w_,f'{m_} {x_},{y_}') for m_,x_,y_,w_,_ in l]] for n,l in stages(EQ,'para_suv01',0).items()}
EDEN={'join':spot('Secretary Lime Evenor',27,35),'boya':boya,'michael':michael,'steps':suv,
 'sets':[{'title':'Eden set I','level':12,'from':0,'claim':11,'items':[15009,2456,2560,5583]},
         {'title':'Eden set II','level':26,'from':12,'claim':22,'items':[15010,2457,13050]},
         {'title':'Eden set III','level':40,'from':23,'claim':37,'items':[15011,2458]}],
 'more':[{'title':'Instructor Ur missions','level':60,'var':'para_2nd01','spot':spot('Instructor Ur',23,35),'note':'Further Eden missions after the three sets.'},
         {'title':'Blacksmith Thorn upgrades','level':80,'var':'para_2nd04','spot':spot('Blacksmith Thorn',111,83),'note':'Needs progress with Instructor Romeo first, and materials.'}]}
print('eden steps',len(suv))
data={'EDEN':EDEN,'TAKEN':TAKEN,'PLACELIST':PLACELIST,'WARPS':WARPS,'STORY':STORY,'AREA':AREA,'MVPS':MVPS,'SHOPS':SHOPS,'REBIRTH':REBIRTH,'SPRITES':SPRITES,'VERSION':VERSION,'MAPS':MAPS,'MOBS':MOBS,'SPAWN':SPAWN,'DROPS':DROPS,'JOBS':JOBS,'SRC':SRC,'BOARDS':BOARDS,'CARDS':CARDS}
os.makedirs(ROOT+'client',exist_ok=True)
open(ROOT+'client/data.js','w').write('// Generated by tools/build.py. Do not edit.\n'+''.join(f'export const {k} = {json.dumps(v,separators=(",",":"))};\n' for k,v in data.items()))

# ---- quests: VARIANTS per place
asc=lambda t:t.encode('ascii','replace').decode().replace('"',"'")
db=['Header:\n  Type: QUEST_DB\n  Version: 3\n\nBody:\n']; lub=['QuestInfoList = {\n']
for base,label,m,x,y in sorted(PLACES.values()):
    for n in range(VARIANTS):
        db.append(f'  - Id: {base+n}\n    Title: Lumi {m}\n')
        lub.append(f'[{base+n}] = {{ Title = "{asc("Go: "+label)[:25]}", Summary = "{m} {x},{y}", IconName = "ico_nq.bmp", Description = {{ "Lumi: <NAVI>{asc(label)}<INFO>{m},{x},{y},0,000,0</INFO></NAVI> ({m} {x},{y})." }} }},\n')
open(ROOT+'db/quest_db.yml','w').write(''.join(db))
open(ROOT+'System/OngoingQuestInfoList.lub','w').write(''.join(lub)+'}\n')

# ---- server script: answers the window. No NPC dialog.
bases=[v[0] for v in sorted(PLACES.values())]
o=[]; w=o.append
w(f'// Guide Companion {VERSION} - generated by tools/build.py. Answers Lumi\'s window; writes only its own quests.')
w('-\tscript\tGuideCompanion\t-1,{\nOnInit:')
for c,ev in [('guide','Open'),('quest','Jobs'),('level','Level'),('money','Money'),('gear','Shops'),('cards','Cards'),('server','Server'),('lumiinfo','Info'),('lumijob','Job'),('lumitrack','Track'),('lumiclear','Clear'),('lumiactive','Active'),('lumieden','Eden'),('lumibgm','Bgm'),('music','Music'),('lumiwhere','Where'),('lumimark','Mark'),('lumiwarp','Warp'),('lumistory','Story')]:
    w(f'\tbindatcmd "{c}", strnpcinfo(3) + "::On{ev}", 0, 99;')
w('\tend;')
for ev,tab in [('Open','jobs'),('Jobs','jobs'),('Level','level'),('Money','zeny'),('Gear','path'),('Cards','cards'),('Server','server')]:
    w(f'On{ev}:\n\tdispbottom "@@event lumi {tab}";\n\tend;')
# player state
w('OnInfo:\n\t.@e = eaclass();\n\t.@n$ = "";')
def mine(cond,keys): w(f'\tif ({cond}) .@n$ = .@n$ + "{",".join(keys)},";')
second_={'Swordman':['knight','crusader'],'Mage':['wizard','sage'],'Archer':['hunter','bard','dancer'],'Acolyte':['priest','monk'],'Merchant':['blacksmith','alchemist'],'Thief':['assassin','rogue']}
third_={'Knight':['runeknight'],'Crusader':['royalguard'],'Wizard':['warlock'],'Sage':['sorcerer'],'Hunter':['ranger'],'Bard':['minstrel','wanderer'],'Dancer':['minstrel','wanderer'],'Priest':['archbishop'],'Monk':['sura'],'Blacksmith':['mechanic'],'Alchemist':['genetic'],'Assassin':['guillotinecross'],'Rogue':['shadowchaser']}
trans_={'Swordman':['lordknight','paladin'],'Mage':['highwizard','professor'],'Archer':['sniper','clown','gypsy'],'Acolyte':['highpriest','champion'],'Merchant':['whitesmith','creator'],'Thief':['assassincross','stalker']}
mine('Class == Job_Novice || Class == Job_Novice_High',[k.lower() for k in second_]+['taekwon','gunslinger','ninja','supernovice'])
for b,l in second_.items():
    mine(f'BaseJob == Job_{b} && BaseClass == Job_{b} && !(.@e & EAJL_UPPER)',l); mine(f'BaseJob == Job_{b} && BaseClass == Job_{b} && (.@e & EAJL_UPPER)',trans_[b])
for b,l in third_.items(): mine(f'BaseJob == Job_{b} && !(.@e & EAJL_THIRD)',l)
mine('Class == Job_Taekwon',['stargladiator','soullinker']); mine('Class == Job_Gunslinger',['rebellion']); mine('Class == Job_Ninja',['kagerou']); mine('Class == Job_SuperNovice',['expandedsn'])
w('\t.@j$ = "Novice";')
for j in WTYPES: w(f'\tif (BaseJob == Job_{j}) .@j$ = "{j}";')
w('\t.@o = getskilllv("MC_OVERCHARGE");\n\tif (.@o > 0) .@o = 5 + .@o * 2;')
w('\t.@d = getskilllv("MC_DISCOUNT");\n\tif (.@d > 0) .@d = 5 + .@d * 2;')
w('\t.@up = (.@e & EAJL_UPPER) ? 1 : 0;\n\t.@sec = (BaseJob != BaseClass && BaseJob != Job_Novice && !(.@e & EAJL_THIRD)) ? 1 : 0;\n\t.@b$ = "";')
for n_,nm_ in enumerate(BOARDNPC): w(f'\tif (getnpcid(0, "{nm_}")) .@b$ = .@b$ + "{n_},";')
fields=['BaseLevel','JobLevel','SkillPoint','.@o','Sex','strcharinfo(3)','.@j$','.@n$','jobname(Class)']+[f'getbattleflag("{f}")' for f in ('item_rate_common','item_rate_heal','item_rate_use','item_rate_equip','item_rate_card','base_exp_rate','job_exp_rate')]+['.@up','.@sec','valkyrie_Q','Zeny','Weight','.@d','getbattleflag("boss_spawn_delay")','.@b$']
# two parts: the server cuts a chat line at 255 characters
w('\tdispbottom "@@reply " + .@atcmd_parameters$[0] + " 1/2 " + '+' + "|" + '.join(fields[:-1])+';')
w('\tdispbottom "@@reply " + .@atcmd_parameters$[0] + " 2/2 |" + .@b$;\n\tend;')
# job progress: stage and how many of each material you carry
w('OnJob:\n\t.@k$ = .@atcmd_parameters$[1];\n\t.@s = 0;\n\tfreeloop(1);')
for k,(var,st) in STG.items():
    if st: w(f'\tif (.@k$ == "{k}") .@s = {var};')
w('\t.@c$ = "";\n\t.@cnt = explode(.@id$, .@atcmd_parameters$[2], ",");' if False else '\t.@c$ = "";\n\texplode(.@id$, .@atcmd_parameters$[2], ",");')
w('\tfor (.@i = 0; .@i < getarraysize(.@id$); .@i++)\n\t\tif (atoi(.@id$[.@i]) > 0) .@c$ = .@c$ + countitem(atoi(.@id$[.@i])) + ",";')
w('\tdispbottom "@@reply " + .@atcmd_parameters$[0] + " 1/1 " + .@s + "|" + .@c$;\n\tend;')
w('OnActive:\n\t.@a$ = "";')
for k_,(var_,st_) in STG.items():
    if st_: w(f'\tif ({var_} > 0) .@a$ = .@a$ + "{k_}:" + {var_} + ",";')
w('\tdispbottom "@@reply " + .@atcmd_parameters$[0] + " 1/1 " + .@a$;\n\tend;')
w('OnStory:\n\tdispbottom "@@reply " + .@atcmd_parameters$[0] + " 1/1 " + ep13_start + "|" + '+' + "," + '.join(q_[3] for q_ in STORYDEF)+';\n\tend;')
# music: asks the client to play a track it already has; only the asking player hears it
w('OnBgm:\n\tif (.@atcmd_numparameters > 1) playBGM .@atcmd_parameters$[1];\n\tdispbottom "@@reply " + .@atcmd_parameters$[0] + " 1/1 ok";\n\tend;')
w('OnMusic:\n\tdispbottom "@@event lumi music";\n\tend;')
w('OnEden:')
slots_=['EQI_ARMOR','EQI_SHOES','EQI_GARMENT','EQI_HEAD_TOP','EQI_HAND_R']
ids_=[15009,2456,2560,5583,15010,2457,13050,15011,2458]
w('\tdispbottom "@@reply " + .@atcmd_parameters$[0] + " 1/1 " + ((countitem(6219) + countitem(22508)) > 0) + "|" + para_suv01 + "," + para_2nd01 + "," + para_2nd04 + "|" + '+' + "," + '.join(f'getequipid({s_})' for s_ in slots_)+' + "|" + '+' + "," + '.join(f'countitem({i})' for i in ids_)+';\n\tend;')
# way-finding that needs no navigation data in the client
w('OnWhere:\n\tdispbottom "@@reply " + .@atcmd_parameters$[0] + " 1/1 " + strcharinfo(3);\n\tend;')
w('OnMark:\n\tviewpoint atoi(.@atcmd_parameters$[3]), atoi(.@atcmd_parameters$[1]), atoi(.@atcmd_parameters$[2]), 1, 0xF0C040;\n\tdispbottom "@@reply " + .@atcmd_parameters$[0] + " 1/1 ok";\n\tend;')
w('OnWarp:\n\t.@m$ = "";\n\tswitch (atoi(.@atcmd_parameters$[1])) {')
for base_,label_,m_,x_,y_ in sorted(PLACES.values()):
    w(f'\tcase {base_}: .@m$ = "{m_}"; .@x = {x_}; .@y = {y_}; break;')
w('''\t}
\t.@r$ = "no";
\t// respect the maps' own rules about leaving and arriving
\tif (.@m$ != "" && Hp > 0 && !getmapflag(strcharinfo(3), mf_nowarp) && !getmapflag(.@m$, mf_nowarpto)) .@r$ = "ok";
\tdispbottom "@@reply " + .@atcmd_parameters$[0] + " 1/1 " + .@r$;
\tif (.@r$ == "ok") warp .@m$, .@x, .@y;
\tend;''')
# tracking: a fresh id each time, so a quest hidden in the tracker comes back
w(f'''OnTrack:
	.@base = atoi(.@atcmd_parameters$[1]);
	.@r$ = "no";
	freeloop(1);
	if (.@atcmd_numparameters > 2) {{
		explode(.@old$, .@atcmd_parameters$[2], ",");
		for (.@k = 0; .@k < getarraysize(.@old$); .@k++) {{
			.@o = atoi(.@old$[.@k]);
			if (.@o < 7300000 || .@o % 10 != 0 || .@o == .@base) continue;
			for (.@i = 0; .@i < {VARIANTS}; .@i++)
				if (checkquest(.@o + .@i) != -1) erasequest .@o + .@i;
		}}
	}}
	if (.@base >= 7300000 && .@base < 7600000 && .@base % 10 == 0) {{
		.@r$ = "added";
		for (.@i = 0; .@i < {VARIANTS}; .@i++)
			if (checkquest(.@base + .@i) != -1) {{ erasequest .@base + .@i; .@r$ = "renewed"; }}
		LumiSeq = (LumiSeq + 1) % {VARIANTS};
		setquest .@base + LumiSeq;
		if (checkquest(.@base + LumiSeq) == -1) .@r$ = "no";
	}}
	dispbottom "@@reply " + .@atcmd_parameters$[0] + " 1/1 " + .@r$;
	end;''')
w('OnClear:\n\t.@n = 0;\n\tfreeloop(1);')
for i in range(0,len(bases),100):
    w(f'\tsetarray .@b[{i}], '+', '.join(map(str,bases[i:i+100]))+';')
w(f'''	for (.@p = 0; .@p < {len(bases)}; .@p++)
		for (.@i = 0; .@i < {VARIANTS}; .@i++)
			if (checkquest(.@b[.@p] + .@i) != -1) {{ erasequest .@b[.@p] + .@i; .@n++; }}
	dispbottom "@@reply " + .@atcmd_parameters$[0] + " 1/1 " + .@n;
	end;
}}''')
open(ROOT+'npc/guide_companion.txt','w').write('\n'.join(o)+'\n')
print('places',len(PLACES),'maps',len(MAPS),'mobs',len(MOBS),'cards',len(CARDS),'gear',len(GEAR),'jobs',len(JOBS),'zerom',[s for s in SPAWN if s[0]==1178])
