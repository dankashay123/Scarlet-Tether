#!/bin/bash
# Every check to run before a build goes to master: 108 jobs, four at a time, about an hour.
#   bash tools/tests/ship.sh <outDir> [1|2] > ship.log 2>&1
# Without a number both halves run. Serve the repo on port 8123 first and do not edit index.html meanwhile.
# Each job prints "[name] its last three lines": count the names (60 and 48), then look for errors, bad or problems above 0.
# Afterwards put the tracked photo folder back: git checkout -- undefined
cd "$(dirname "$0")/../.." || exit 1
[ -n "$1" ] || { echo "ship.sh <outDir> [1|2]"; exit 1; }
mkdir -p "$1"; O=$(cd "$1" && pwd); T=tools/tests
curl -s -o /dev/null localhost:8123 || { echo "nothing serves port 8123"; exit 1; }
run() { local t=$1; shift; echo "[$t] $(timeout 580 env "$@" 2>&1 | grep -v '^ *$' | tail -${N:-3} | cut -c1-420)"; }
export -f run
go() { sed "s# T/# $T/#; s# O\b# $O#" | xargs -P 4 -L 1 bash -c 'run "$@"' _; }
[ "$2" = 2 ] || go <<'L'
bestanch ONLYB=1 HERO=anchoress node T/bestplay.cjs - 200 18 1,2,3,4
goals node T/round256.cjs O 844x390 goals
pages node T/round256.cjs O 667x375 pages
pagesL TEXT=large HERO=anchoress node T/round256.cjs O 667x375 pages
r255 node T/round255.cjs O 844x390 goals,screens
menus667 node T/menus.cjs O 667x375
menusL TEXT=large node T/menus.cjs O 667x375
menus932 node T/menus.cjs O 932x430
qsite node T/quests.cjs O 844x390 side,site
qregion node T/quests.cjs O 844x390 region
r202 node T/round202.cjs O 844x390 maps,travel,board
clip node T/clip.cjs 8 1,2
clipb node T/clip.cjs 8 3,4,5
maps node T/maps.cjs 40
r257 node T/round257.cjs 8 1,3
r257b node T/round257.cjs 8 2,4,5,6
undergrave node T/round201.cjs O 844x390 grave
graverooms node T/round218.cjs O 844x390 grave
musterhall HERO=saint KIT=choir STATION=12 NODRAW=1 node T/round243.cjs O 844x390 muster
cutssaint HERO=saint node T/cuts.cjs 667x375 cards gems,panes,rubrics,fullgear,fullhallowed,sets
cutssling HERO=sling TEXT=large node T/cuts.cjs 667x375 cards fullgear,fullhallowed,rubrics
r251 PART=0/6 node T/round251.cjs O 844x390 both
playsaint HERO=saint STATION=12 node T/play.cjs 30 4 -
playsmith HERO=smith STATION=12 node T/play.cjs 30 4 -
uses node T/uses.cjs O 844x390 rooms,open 2
r217 HERO=saint node T/round217.cjs O 844x390 walk
marks2 SEASON=2 node T/marks.cjs
marks0 SEASON=0 node T/marks.cjs
ways0 SEASON=0 node T/ways.cjs
ways2 SEASON=2 node T/ways.cjs
roads node T/roads.cjs
floats node T/floats.cjs
still node T/still.cjs
regionclip ODD=1 node T/regionclip.cjs 3
soak SOAK_DEATH=0.04 node T/soak.cjs O 200
soaksling SOAK_DEATH=0.04 SOAK_HERO=sling node T/soak.cjs O 200
err node T/err.cjs
dev node T/dev.cjs O
monkey node T/monkey.cjs O 150 saint 667x375
monkeysm node T/monkey.cjs O 150 smith 844x390
wardens node T/wardens.cjs O bellwright,charnelKing
floor node T/floor.cjs O
r260 env QUESTS=1 node T/round260.cjs O 6
r261n node T/numbers.cjs
r261b env PARTS=gear,win,tal,all,two node T/build261.cjs
r262 node T/round262.cjs O
speedpix HERO=mendicant,anchoress PIX=1 node T/speed.cjs 260 1
r248 node T/round248.cjs O 844x390 guide
r261d node T/round260.cjs O 6 s1r,s2o,s3r,s4o,s5r,under
r259 node T/round259.cjs O
r207 node T/round207.cjs O 844x390 houses
chap4 HERO=anchoress CAP=150 node T/first.cjs O/fa 60 200
r254 node T/round254.cjs O 844x390 end
e2e node T/e2e.cjs O
snd node T/round205.cjs O names,decode,menus,places
mem node T/memory.cjs 4
r263 node T/round263.cjs down,portal,region,seam
bestsaint ONLYB=1 HERO=saint node T/bestplay.cjs - 200 18 1,2,3,4
bestsling ONLYB=1 HERO=sling node T/bestplay.cjs - 200 18 1,2,3,4
opening HERO=mendicant ONCE=0 CAP=95 node T/first.cjs O/fm 60 200
L
[ "$2" = 1 ] || go <<'L'
house1 node T/round273.cjs O 667x375 talks
house2 node T/round273.cjs O 667x375 hub,home,lazy
house3 node T/round273.cjs O 844x390 seek,resume
house5 node T/round273.cjs O 667x375 stairs
house4 HERO=smith TEXT=large node T/round273.cjs O 667x375 pages,films
wa1 node T/round275.cjs O 844x390 away,corner bellwright,candlemass,cardinal,charnelKing,ladyOfNails,tideBishop
wa2 node T/round275.cjs O 667x375 away,corner organist,ossuarch,ashWidow,doorkeeper,hollowSaint,tallyman
wa3 node T/round275.cjs O 844x390 away,corner pruner,firstTree,wholeweight,housekeeper,saintabove
wcost node T/round275.cjs O 844x390 cost bellwright,tideBishop,ashWidow,firstTree,wholeweight,housekeeper,saintabove
wfilm N=3 node T/round275.cjs O 844x390 film wholeweight,housekeeper,saintabove
chends node T/round272.cjs O 667x375
h276a node T/round276.cjs O 667x375 rooms
h276b node T/round276.cjs O 667x375 hub,taken
h276c node T/round276.cjs O 844x390 week,visit
h277a TAG=a node T/round277.cjs O deaths
h277b TAG=b node T/round277.cjs O arrive s1,s2,s3,s4,s5,vigil,gaol,past,muster,yard,cell
h277c TAG=c node T/round277.cjs O arrive grave,house,moor,fen,ash,salt,isle,port,home,homeport,homehouse
h277d HERO=smith HALO=flame,bone PET=hart,beetle node T/round277.cjs O looks
looks HERO=anchoress node T/round265.cjs O 844x390 look
ports HERO=saint node T/round266.cjs O 667x375 portal
look1 HERO=saint node T/round266.cjs O 844x390 portal,store
look2 HERO=mendicant node T/round266.cjs O 844x390 sets,halos,robes
look3 HERO=anchoress node T/round266.cjs O 844x390 sets,halos,robes
look4 HERO=smith node T/round266.cjs O 844x390 sets,halos,robes
look5 HERO=sling node T/round266.cjs O 844x390 sets,halos,robes
look6 HERO=saint node T/round266.cjs O 844x390 sets,halos,robes
shop HERO=saint node T/round265.cjs O 667x375 shop
r222 node T/round222.cjs O 667x375 photos
r222l TEXT=large HERO=smith node T/round222.cjs O 667x375 photos
dyes node T/round222.cjs O 844x390 dyes
load node T/round228.cjs O 844x390 load
sheets PART=0/2 node T/round244.cjs O sheets
sheetsb PART=1/2 node T/round244.cjs O sheets
words node T/round223.cjs O 667x375 words
undo node T/round250.cjs O 844x390 undo,mirror
level node T/round254.cjs O 844x390 level
r235 node T/round235.cjs O 844x390 blows mendicant
dash1 HALO=thorns node T/round251.cjs O 844x390 dash
dash2 SKIN=void node T/round251.cjs O 844x390 dash
portala node T/round233.cjs O 844x390 portal,portal2
portalb node T/round233.cjs O 844x390 portal3,resume
worksm node T/round232.cjs O 844x390 work set
worksl HERO=sling node T/round252.cjs O 844x390 work set
fights HERO=saint STATIONS=4,10 node T/fights.cjs bellwright,cardinal 2
sets72 node T/round72.cjs O 844x390
pet node T/round229.cjs O 844x390 pages
r246 HERO=mendicant STATION=20 SETS=bell,iron node T/play.cjs 20 1,2,3,4 -
cutstap HERO=smith node T/cuts.cjs 667x375 taps
L
