-- Run from drop-race with Aseprite -b --script export.lua
local master=Image{fromFile="art/master.png"}
local guards=Image{fromFile="art/guards.png"}
local pc=app.pixelColor
local function tile(src,x,y,w,h,dw,dh)
  local s=Sprite(w,h)
  s.cels[1].image=Image(src,Rectangle(x,y,w,h))
  app.command.SpriteSize{ui=false,width=dw*2,height=dh*2,method="bilinear"}
  app.command.SpriteSize{ui=false,width=dw,height=dh,method="bilinear"}
  local img=Image(dw,dh)
  img:drawSprite(s,1)
  s:close()
  return img
end
local function save(name,frames,ms)
  local w,h=frames[1].width,frames[1].height
  local s=Sprite(w,h)
  s.layers[1].name=name
  local sheet=Image(w*#frames,h)
  for i,img in ipairs(frames) do
    if i==1 then s.cels[1].image=img
    else s:newCel(s.layers[1],s:newEmptyFrame(),img,Point(0,0)) end
    s.frames[i].duration=ms/1000
    sheet:drawImage(img,Point((i-1)*w,0))
  end
  sheet:saveAs("art/raw/"..name..".png")
  sheet=Image(w*#frames,h)
  for i,cel in ipairs(s.cels) do
    local img=cel.image:clone()
    cel.image=img
    sheet:drawImage(img,Point((i-1)*w,0))
  end
  s:saveAs("art/"..name..".aseprite")
  sheet:saveAs("art/"..name..".png")
  print(name,#frames,w,h)
  s:close()
end
local closed=tile(master,54,0,432,504,114,132)
local open=tile(master,566,0,432,504,114,132)
local doors={closed}
for j=1,7 do
  local f=closed:clone()
  local t=j/8
  for p in f:pixels() do
    local dx,y=math.abs(p.x-56.5)*1.5,p.y*1.5
    if (y>=66 and y<138 and dx<(20+(y-66)*.2)*t) or
       (y>=126 and y<188 and dx>34 and dx<34+52*t and y<126+62*t) or
       (y>=138 and dx<=43 and y<138+51*t) then p(open:getPixel(p.x,p.y)) end
  end
  table.insert(doors,f)
end
table.insert(doors,open)
save("pod",doors,80)
local function step(x) return tile(master,x+35,512,444,504,64,72) end
save("marine",{step(0),step(512),step(0),step(1024)},130)
save("infantry",{tile(guards,150,0,612,986,40,64),tile(guards,766,0,612,986,40,64)},500)
