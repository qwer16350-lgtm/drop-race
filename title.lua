-- Menu close-up from the original closed pod, before flight-sheet reduction.
local source=Image{fromFile="art/master.png"}
local s=Sprite(432,504)
s.cels[1].image=Image(source,Rectangle(54,0,432,504))
app.command.SpriteSize{ui=false,width=180,height=210,method="bilinear"}
local img=Image(180,210)
img:drawSprite(s,1)
s:close()
local hero=Sprite(180,210)
hero.cels[1].image=img
hero:saveAs("art/hero.aseprite")
img:saveAs("art/hero.png")
hero:close()
