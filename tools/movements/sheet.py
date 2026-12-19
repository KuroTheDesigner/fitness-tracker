"""Read delivered WebPs back, composite alpha on charcoal, caption with Windows fonts."""
import numpy as np
w,h=2500,2030
sheet=np.zeros((h,w,4),np.float32)
sheet[:]=(.005,.009,.011,1)
labels=[]
for j,row in enumerate(rows):
    name=row[0]
    x,y=(j%5)*500,(j//5)*290
    labels.append(name)
    sheet[y:y+286,x:x+496,:3]=(.012,.019,.021)
    for n,pose in enumerate(('start','finish')):
        image=bpy.data.images.load(str(out.parent/manifest[name][pose]))
        assert tuple(image.size)==(640,640) and image.channels==4
        pix=np.empty(640*640*4,np.float32)
        image.pixels.foreach_get(pix)
        pix=pix.reshape(640,640,4)[::-1]
        assert pix[:,:,3].min()==0 and pix[:,:,3].max()==1
        rgb=pix[:,:,:3]*pix[:,:,3:]+(1-pix[:,:,3:])*np.array([.012,.019,.021])
        idx=np.arange(240)*640//240
        small=sum(rgb[(idx+dy)[:,None],(idx+dx)[None,:]] for dy in (0,1) for dx in (0,1))*.25
        l=x+6+n*244
        sheet[y+40:y+280,l:l+240,:3]=small
        bpy.data.images.remove(image)
canvas=bpy.data.images.new('Overview',width=w,height=h,float_buffer=True)
canvas.pixels.foreach_set(np.ascontiguousarray(sheet[::-1]).ravel())
canvas.filepath_raw=str(work/'pairs.png')
canvas.file_format='PNG'
canvas.save()
(work/'labels.txt').write_text('\n'.join(labels))
subprocess.run(['powershell.exe','-NoProfile','-Command',"""
Add-Type -AssemblyName System.Drawing
$im=[Drawing.Image]::FromFile((Resolve-Path work/pairs.png))
$g=[Drawing.Graphics]::FromImage($im)
$g.TextRenderingHint='AntiAliasGridFit'
$title=[Drawing.Font]::new('Segoe UI',12,[Drawing.FontStyle]::Bold)
$tag=[Drawing.Font]::new('Segoe UI',8,[Drawing.FontStyle]::Bold)
$mint=[Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(60,240,143))
$i=0
foreach($name in Get-Content work/labels.txt){
  $x=($i%5)*500
  $y=[math]::Floor($i/5)*290
  $g.DrawString(('{0:00}' -f ($i+1)),$title,$mint,$x+12,$y+10)
  $g.DrawString($name,$title,[Drawing.Brushes]::White,$x+45,$y+10)
  $g.DrawString('START      /      FINISH',$tag,$mint,$x+357,$y+15)
  $i++
}
$g.Dispose()
$im.Save((Join-Path $PWD 'contact-sheet.png'),[Drawing.Imaging.ImageFormat]::Png)
$im.Dispose()
"""],cwd=root,check=True)
