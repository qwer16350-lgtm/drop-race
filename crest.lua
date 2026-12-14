-- Reduce the painted master, then snap shading to three metal ramps.
local src=Image{fromFile="art/crest-source.png"}
local w,h=128,34
local master=Sprite(2156,560)
master.cels[1].image=Image(src,Rectangle(8,84,2156,560))
app.command.SpriteSize{ui=false,width=w,height=h,method="bilinear"}
local reduced=Image(w,h)
reduced:drawSprite(master,1)
master:close()
local metals={
 {0x080916,0x382136,0x71351a,0xb15a1c,0xce8126,0xeda537,0xffcd54,0xffe785,0xfff5c2},
 {0x080916,0x22283e,0x344062,0x546990,0x748bab,0x99b5d2,0xc2d6eb,0xe2f4ff,0xffffff},
 {0x080916,0x321725,0x66271d,0x913c20,0xb75a33,0xdf7846,0xff9f67,0xffc493,0xffe6bf}
}
local sprite=Sprite(w,h)
local sheet=Image(3*w,h)
local pc=app.pixelColor
for i,ramp in ipairs(metals) do
 local img=Image(w,h)
 for y=0,h-1 do
  for x=0,w-1 do
   local p=reduced:getPixel(x,y)
   if pc.rgbaA(p)>126 then
    local v=(pc.rgbaR(p)*3+pc.rgbaG(p)*6+pc.rgbaB(p))/10
    local j=1
    for _,cut in ipairs({38,75,110,140,166,191,216,235}) do if v>=cut then j=j+1 end end
    local k=ramp[j]
    img:drawPixel(x,y,pc.rgba(k>>16,(k>>8)&255,k&255,255))
   end
  end
 end
 if i==1 then sprite.cels[1].image=img else sprite:newCel(sprite.layers[1],sprite:newEmptyFrame(),img,Point(0,0)) end
 sheet:drawImage(img,Point(w*(i-1),0))
end
sprite:saveAs("art/crest.aseprite")
sheet:saveAs("art/crest.png")
sprite:close()
