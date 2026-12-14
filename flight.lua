-- Build bank and damage cels from the original large closed pod.
local source=Image{fromFile="art/master.png"}
local pc=app.pixelColor
local s=Sprite(114,132)
local sheet=Image(114*15,132)
for damage=0,2 do
 for bank=-2,2 do
  local src=Image(432,504)
  for y=0,503 do
   local offset=math.floor(bank*9*math.sin(y/504*math.pi))
   src:drawImage(Image(source,Rectangle(54,y,432,1)),Point(offset,y))
  end
  local big=Sprite(432,504)
  big.cels[1].image=src
  app.command.SpriteSize{ui=false,width=342,height=396,method="bilinear"}
  app.command.SpriteSize{ui=false,width=114,height=132,method="bilinear"}
  local img=Image(114,132)
  img:drawSprite(big,1)
  big:close()
  local function dot(x,y,col)
   for u=x*2,x*2+1 do
    for v=y*2,y*2+1 do
     if pc.rgbaA(img:getPixel(u,v))>180 then img:drawPixel(u,v,col) end
    end
   end
  end
  local steel=pc.rgba(180,198,210,255)
  local shade=pc.rgba(13,15,33,255)
  local fire=pc.rgba(255,92,20,255)
  for _,side in ipairs({-1,1}) do
   for y=23,54,5 do
    local x=28+side*(13+math.floor((y-23)*.25))+bank
    dot(x,y,steel)
    dot(x,y+1,shade)
   end
  end
  for i=1,damage*12 do
   local y=18+i
   local x=39+bank+math.floor(i*.34)+math.floor(math.sin(i*1.4)*1.8)
   for j=-damage,damage do dot(x+j,y,shade) end
   dot(x,y,fire)
   if i%4==0 then dot(x-1,y,pc.rgba(255,220,112,255)) end
   if damage==2 and i>9 then
    for j=50+math.floor(math.sin(i)*2),56 do dot(j,y,0) end
   end
  end
  local f=damage*5+bank+2
  if f==0 then s.cels[1].image=img else s:newCel(s.layers[1],s:newEmptyFrame(),img,Point(0,0)) end
  sheet:drawImage(img,Point(f*114,0))
 end
end
s:saveAs("art/flight.aseprite")
sheet:saveAs("art/flight.png")
s:close()
