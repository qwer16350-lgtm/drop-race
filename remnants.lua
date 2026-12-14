-- Small ground props. The origin for tumbling and contact is the tile centre.
local frames={
 -- helmet, goggles and chin strap
 {
 "     #######",
 "   ##hgggggo##",
 "  #hhgggoggggo#",
 " #hgggggoggggoo#",
 " #gggggoooogggos#",
 "#ogggo######ooos#",
 "#ooo#ccw#ccw#oss#",
 " #oo#bbb#bbb#ss##",
 "##ggg#######gggss#",
 "#hhgggggooooooss##",
 " ##ssssssssss###",
 "   #####  #t#",
 "     #t###s#",
 "      #####",
 },
 -- field boot with wrapped gaiter
 {
 " ##s######",
 " #tbbssbb#",
 " #httottt#",
 " #tttbbsb#",
 " #bmmtbbb#",
 " #tbbmtbb#",
 " #bmmmtbb##",
 " #bbtttbbbb###",
 " #bbbbbbttttbb##",
 " #stbbbbbttttbbb#",
 " #ssssbbbbbsssss#",
 " #bbbbssssssbbbb#",
 " ###s########s##",
 },
 -- gloved hand, palm down, with armour cuff
 {
 "       ###",
 "      #htb#",
 "      #ttb#   ###",
 "  ####bbbb####mtb#",
 " #hgg#ttttttbb###",
 " #ggg#tmmtttttbbb##",
 " #ogo#tttttbbttttb#",
 " #ogo#tbbtttb######",
 " #oso#tttttbbbtttb#",
 " #sss#bbbbbbbb####",
 "  ############btb#",
 "             ####",
 },
 -- pack with straps
 {
 "   #########",
 "  #ththhhttt#",
 "  #bbtb#btbb#",
 "###############",
 "#go#ghggggg#go#",
 "#oo#goggggo#oo#",
 "#go#sstssts#go#",
 "#oo#gmtggmt#oo#",
 "#ss#gbtggbt#ss#",
 " ##oottoottos#",
 "  #ssbbssbbs#",
 "   #########",
 },
 -- broken vox receiver
 {
 "            #",
 "           #m",
 "          #m",
 "         #m",
 "   ######b#",
 "  #mgoggos#",
 " #om####go#",
 " #oo#cc#os#",
 " #oo####os#",
 " #ommbmbbs#",
 "  #sssss##",
 "   #####",
 },
 -- chipped shoulder plate
 {
 "    #####",
 "  ##hhggg##",
 " #hgggggggo#",
 " #ggwgggwgo#",
 "#ogggwwwggo#",
 "#oogggwggos#",
 " #osggggos#",
 " #ssss#oss#",
 "  #### ###",
 }
}
local palette={['#']=0x100e18,h=0xc4b579,g=0x797644,o=0x524e2f,s=0x241e20,
 t=0x926342,b=0x4c3029,m=0xc29b65,w=0xf3d798,c=0x88d4cb}
local spr=Sprite(24,18)
local sheet=Image(24*#frames,18)
for i,rows in ipairs(frames) do
 local width=0
 for _,row in ipairs(rows) do width=math.max(width,#row) end
 local img=Image(24,18)
 for y,row in ipairs(rows) do
  for x=1,#row do
   local col=palette[row:sub(x,x)]
   if col then
    img:drawPixel(x-1+(24-width)//2,y-1+(18-#rows)//2,app.pixelColor.rgba(col>>16,(col>>8)&255,col&255,255))
   end
  end
 end
 if i==1 then spr.cels[1].image=img else spr:newCel(spr.layers[1],spr:newEmptyFrame(),img,Point(0,0)) end
 sheet:drawImage(img,Point(24*(i-1),0))
end
spr:saveAs("art/remnants.aseprite")
sheet:saveAs("art/remnants.png")
spr:close()
