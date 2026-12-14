-- Eight full body cels, pivoting the raised arm at the elbow.
local src=Image{fromFile="art/infantry.png"}
local spr=Sprite(48,68)
local sheet=Image(384,68)
local hand={
 "....k.k..",
 "..k.khkk.",
 ".khkhyhk.",
 ".kyhyhsk.",
 "..hyhyskk",
 "..khyhshk",
 "...khhsk.",
 "...kssk.."
}
local ink={k=0x321f22,h=0xc97949,y=0xffbd7b,s=0x86412e}
for f,reach in ipairs({-6,-4,-1,2,4,3,0,-4}) do
 local img=Image(48,68)
 for y=0,63 do for x=0,39 do
  local p=src:getPixel(40+x,y)
  if y>=17 or x>=13 then img:drawPixel(x+4,y+4,p)
  elseif y>=11 then
   local dx=math.floor((reach+2)*(17-y)/11+.5)
   img:drawPixel(x+4+dx,y+4,p)
  end
 end end
 for row,line in ipairs(hand) do
  local dx=math.floor((reach+2)*(8-row)/11+.5)
  for j=1,#line do
   local v=ink[line:sub(j,j)]
   if v then img:drawPixel(9+reach+j+dx,6+row,app.pixelColor.rgba(v>>16,(v>>8)&255,v&255,255)) end
  end
 end
 if f==1 then spr.cels[1].image=img else spr:newCel(spr.layers[1],spr:newEmptyFrame(),img,Point(0,0)) end
 spr.frames[f].duration=.09
 sheet:drawImage(img,Point(48*(f-1),0))
end
spr:saveAs("art/waveguard.aseprite")
sheet:saveAs("art/waveguard.png")
spr:close()
