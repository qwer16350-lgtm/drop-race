-- One connected heat shield, recessed side seams and a raised nose cap.
local half={
 "........gw",
 ".......dss",
 "......dsws",
 "....b.dmdm",
 "....bdssws",
 "...dbdsaad",
 "...badabbd",
 "..dbdsbabd",
 "..badsaaad",
 "..badswwgg",
 ".dbdsagwwg",
 ".badsaaagd",
 ".badsaaaad",
 "dbadsabbbd",
 "dbadsaaaad",
 "dbadsagagd",
 "dbadssmmss",
 ".dsmmsswww",
 "..dmssswss",
 "...dmmssws",
 ".....dmmmm",
 ".......ddd"
}
local w,h=19,#half
local spr=Sprite(w,h)
local sheet=Image(w*6,h)
local teams={{0x345ad4,0x84bdff},{0xbf3432,0xff9281},{0x168a78,0x76ffe1},{0x915296,0xf1adff},{0xc06e26,0xffdc6c},{0x55799e,0xc4e8ff}}
for i,team in ipairs(teams) do
 local ink={a=team[1],b=team[2],d=0x121528,m=0x413e4a,s=0x928880,g=0xffad22,w=0xffefba}
 local img=Image(w,h)
 for y,line in ipairs(half) do
  for x=0,9 do
   local k=ink[line:sub(x+1,x+1)]
   if k then
    local v=app.pixelColor.rgba(k>>16,(k>>8)&255,k&255,255)
    img:drawPixel(x,y-1,v)
    img:drawPixel(w-1-x,y-1,v)
   end
  end
 end
 if i==1 then spr.cels[1].image=img else spr:newCel(spr.layers[1],spr:newEmptyFrame(),img,Point(0,0)) end
 sheet:drawImage(img,Point(w*(i-1),0))
end
spr:saveAs("art/scout.aseprite")
sheet:saveAs("art/scout.png")
spr:close()