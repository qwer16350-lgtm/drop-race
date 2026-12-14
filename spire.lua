local src=Image{fromFile="art/spire-source.png"}
local w,h=124,236
local big=Sprite(src.width,src.height)
big.cels[1].image=src
for _,scale in ipairs({3,1}) do
 app.command.SpriteSize{ui=false,width=w*scale,height=h*scale,method="bilinear"}
end
local base=Image(w,h)
base:drawSprite(big,1)
big:close()
local pc=app.pixelColor
local s=Sprite(w,h)
local sheet=Image(w*12,h)
local function tone(v)
 return math.max(0,math.min(255,math.floor((v*1.09+2)/8)*8))
end
for f=0,11 do
 local img=Image(w,h)
 local power=f<8 and 0 or (f-7)/4
 for p in base:pixels() do
  local v=p()
  if pc.rgbaA(v)>=126 then
   local x,y=p.x,p.y
   local r,g,b=pc.rgbaR(v),pc.rgbaG(v),pc.rgbaB(v)
   local d=math.sqrt((x-61.5)^2+(y-46.5)^2)
   local wave=math.max(0,1-math.abs(((y/72+f/8)%1)-.5)*7)
   local green=math.min(1,math.max(0,(g-r-10)/85))
   local light=green*(wave*65+power*85)+power*math.max(0,1-d/34)^2*240
   img:drawPixel(x,y,pc.rgba(tone(r+light*.62),tone(g+light),tone(b+light*.92),255))
  end
 end
 if f==0 then s.cels[1].image=img else s:newCel(s.layers[1],s:newEmptyFrame(),img,Point(0,0)) end
 s.frames[f+1].duration=f<8 and .1 or .05
 sheet:drawImage(img,Point(w*f,0))
end
s:saveAs("art/spire.aseprite")
sheet:saveAs("art/spire.png")
s:close()
