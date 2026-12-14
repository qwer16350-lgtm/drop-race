local src=Image{fromFile="art/fleet-source.png"}
local pc=app.pixelColor
local w,h=320,80
local sheet=Image(w*2,h)
local sprites=Sprite(w,h)
for f=1,2 do
 local big=Sprite(2172,480)
 local img=Image(2172,480)
 local offset=f==1 and 20 or -310
 for y=0,723 do
  for x=0,2171 do
   local split=x<630 and 379 or 449
   if (y<split)==(f==1) then img:drawPixel(x,y+offset,src:getPixel(x,y)) end
  end
 end
 big.cels[1].image=img
 for _,scale in ipairs({3,1}) do
  app.command.SpriteSize{ui=false,width=312*scale,height=70*scale,method="bilinear"}
 end
 local cel=Image(w,h)
 cel:drawSprite(big,1,Point(4,5))
 big:close()
 local function tone(v) return math.min(255,math.floor(v*1.17/8)*8) end
 for it in cel:pixels() do
  local p=it()
  if pc.rgbaA(p)<115 then it(0) else
   it(pc.rgba(tone(pc.rgbaR(p)),tone(pc.rgbaG(p)),tone(pc.rgbaB(p)),255))
  end
 end
 if f==1 then sprites.cels[1].image=cel else sprites:newCel(sprites.layers[1],sprites:newEmptyFrame(),cel,Point(0,0)) end
 sheet:drawImage(cel,Point((f-1)*w,0))
end
sprites:saveAs("art/fleet.aseprite")
sheet:saveAs("art/fleet.png")
sprites:close()
