$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$ProjectRoot = Split-Path -Parent $PSScriptRoot
$OutputDir = Join-Path $ProjectRoot 'data\visualizations\static'
$AnalysisDir = Join-Path $ProjectRoot 'data\analysis'
$DatasetPath = Join-Path $ProjectRoot 'data\processed\lampung_insight_dataset.csv'
New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
Add-Type -AssemblyName System.Drawing

$script:Ops = [System.Collections.Generic.List[object]]::new()
$script:Colors = @{
    Navy = '#102B46'; Blue = '#2875B8'; Green = '#16865A'; Amber = '#D99A35'
    Background = '#F4F7FA'; Text = '#263746'; White = '#FFFFFF'; Grid = '#D7E0E8'
    SoftBlue = '#DCEAF5'; SoftGreen = '#DDEFE7'; SoftAmber = '#F6E9D3'
    Gray = '#526575'; AccessibleAmber = '#8A5A0A'; Sensitivity = '#D99A35'
}
$script:IndicatorDefs = @(
    [pscustomobject]@{ Short='Kemiskinan'; Full='Persentase Penduduk Miskin'; Unit='persen (%)'; ChangeUnit='poin persentase'; Color=$script:Colors.Blue; Soft=$script:Colors.SoftBlue; Key='poverty' },
    [pscustomobject]@{ Short='RLS Metode Baru'; Full='Rata-rata Lama Sekolah (Metode Baru)'; Unit='tahun'; ChangeUnit='tahun'; Color=$script:Colors.Green; Soft=$script:Colors.SoftGreen; Key='education' },
    [pscustomobject]@{ Short='UHH LF SP2020'; Full='Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)'; Unit='tahun'; ChangeUnit='tahun'; Color=$script:Colors.Amber; Soft=$script:Colors.SoftAmber; Key='health' }
)
$script:YearColors = @($script:Colors.Navy, $script:Colors.Blue, $script:Colors.Green, $script:Colors.Amber, $script:Colors.Text)
$script:YearShapes = @('circle', 'square', 'diamond', 'triangle', 'cross')
$script:Culture = [System.Globalization.CultureInfo]::GetCultureInfo('id-ID')

function Csv([string]$Name) {
    $path = Join-Path $AnalysisDir $Name
    if (-not (Test-Path -LiteralPath $path)) { throw "CSV sumber tidak ditemukan: $Name" }
    return @(Import-Csv -LiteralPath $path)
}
function Num($Value) {
    return [double]::Parse([string]$Value, [System.Globalization.CultureInfo]::InvariantCulture)
}
function Fmt([double]$Value, [int]$Digits = 2) {
    $format = 'N' + $Digits
    return $Value.ToString($format, $script:Culture)
}
function Add-Rect([double]$X,[double]$Y,[double]$W,[double]$H,[string]$Fill,[string]$Stroke = 'none',[double]$StrokeWidth = 0) {
    [void]$script:Ops.Add([pscustomobject]@{ Kind='rect'; X=$X; Y=$Y; W=$W; H=$H; Fill=$Fill; Stroke=$Stroke; StrokeWidth=$StrokeWidth })
}
function Add-Line([double]$X1,[double]$Y1,[double]$X2,[double]$Y2,[string]$Color,[double]$Width = 2,[string]$Dash = 'solid') {
    [void]$script:Ops.Add([pscustomobject]@{ Kind='line'; X1=$X1; Y1=$Y1; X2=$X2; Y2=$Y2; Color=$Color; Width=$Width; Dash=$Dash })
}
function Add-Text([double]$X,[double]$Y,[string]$Text,[double]$Size = 20,[string]$Color = '#263746',[string]$Weight = 'normal',[string]$Align = 'left') {
    [void]$script:Ops.Add([pscustomobject]@{ Kind='text'; X=$X; Y=$Y; Text=$Text; Size=$Size; Color=$Color; Weight=$Weight; Align=$Align })
}
function Add-Circle([double]$X,[double]$Y,[double]$Radius,[string]$Fill,[string]$Stroke = '#102B46',[double]$StrokeWidth = 2) {
    [void]$script:Ops.Add([pscustomobject]@{ Kind='circle'; X=$X; Y=$Y; R=$Radius; Fill=$Fill; Stroke=$Stroke; StrokeWidth=$StrokeWidth })
}
function Add-Polygon([array]$Points,[string]$Fill,[string]$Stroke = 'none',[double]$StrokeWidth = 0) {
    [void]$script:Ops.Add([pscustomobject]@{ Kind='polygon'; Points=$Points; Fill=$Fill; Stroke=$Stroke; StrokeWidth=$StrokeWidth })
}
function Add-Marker([string]$Shape,[double]$X,[double]$Y,[double]$Size,[string]$Fill,[string]$Stroke = '#102B46',[double]$StrokeWidth = 2) {
    [void]$script:Ops.Add([pscustomobject]@{ Kind='marker'; Shape=$Shape; X=$X; Y=$Y; Size=$Size; Fill=$Fill; Stroke=$Stroke; StrokeWidth=$StrokeWidth })
}
function MapX([double]$Value,[double]$Min,[double]$Max,[double]$Left,[double]$Right) {
    return $Left + (($Value - $Min) / ($Max - $Min)) * ($Right - $Left)
}
function MapY([double]$Value,[double]$Min,[double]$Max,[double]$Top,[double]$Bottom) {
    return $Bottom - (($Value - $Min) / ($Max - $Min)) * ($Bottom - $Top)
}
function Add-Panel([double]$X,[double]$Y,[double]$W,[double]$H) {
    Add-Rect $X $Y $W $H $script:Colors.White $script:Colors.Grid 1
}
function Header([int]$W,[string]$Title,[string]$Subtitle) {
    Add-Text 72 42 $Title 42 $script:Colors.Navy 'bold'
    Add-Text 74 100 $Subtitle 22 $script:Colors.Text
    Add-Line 72 151 ($W - 72) 151 $script:Colors.Grid 2
}
function Footer([int]$W,[int]$H,[string]$Text) {
    Add-Line 72 ($H - 72) ($W - 72) ($H - 72) $script:Colors.Grid 1
    Add-Text 74 ($H - 54) $Text 15 $script:Colors.Gray
}
function Get-Def([string]$Key) {
    return $script:IndicatorDefs | Where-Object Key -eq $Key | Select-Object -First 1
}
function Get-TrendRows([string]$Key) {
    $name = switch ($Key) { poverty {'poverty_trend.csv'} education {'education_trend.csv'} health {'health_trend.csv'} }
    return @(Csv $name | Sort-Object { [int]$_.tahun })
}
function Write-Svg([string]$Path,[int]$W,[int]$H) {
    $sb = [System.Text.StringBuilder]::new()
    [void]$sb.AppendLine(('<svg xmlns="http://www.w3.org/2000/svg" width="{0}" height="{1}" viewBox="0 0 {0} {1}" role="img">' -f $W,$H))
    [void]$sb.AppendLine(('<rect x="0" y="0" width="{0}" height="{1}" fill="{2}"/>' -f $W,$H,$script:Colors.Background))
    foreach ($op in $script:Ops) {
        switch ($op.Kind) {
            rect {
                $stroke = if ($op.Stroke -eq 'none') { 'none' } else { $op.Stroke }
                [void]$sb.AppendLine(('<rect x="{0}" y="{1}" width="{2}" height="{3}" fill="{4}" stroke="{5}" stroke-width="{6}"/>' -f $op.X,$op.Y,$op.W,$op.H,$op.Fill,$stroke,$op.StrokeWidth))
            }
            line {
                $dash = if ($op.Dash -eq 'dash') { ' stroke-dasharray="7 7"' } else { '' }
                [void]$sb.AppendLine(('<line x1="{0}" y1="{1}" x2="{2}" y2="{3}" stroke="{4}" stroke-width="{5}"{6}/>' -f $op.X1,$op.Y1,$op.X2,$op.Y2,$op.Color,$op.Width,$dash))
            }
            text {
                $anchor = switch ($op.Align) { center {'middle'} right {'end'} default {'start'} }
                $weight = if ($op.Weight -eq 'bold') { '700' } else { '400' }
                $safeText = [System.Security.SecurityElement]::Escape([string]$op.Text)
                [void]$sb.AppendLine(('<text x="{0}" y="{1}" fill="{2}" font-family="Segoe UI, Arial, sans-serif" font-size="{3}" font-weight="{4}" text-anchor="{5}" dominant-baseline="hanging">{6}</text>' -f $op.X,$op.Y,$op.Color,$op.Size,$weight,$anchor,$safeText))
            }
            circle {
                [void]$sb.AppendLine(('<circle cx="{0}" cy="{1}" r="{2}" fill="{3}" stroke="{4}" stroke-width="{5}"/>' -f $op.X,$op.Y,$op.R,$op.Fill,$op.Stroke,$op.StrokeWidth))
            }
            polygon {
                $pairs = @($op.Points | ForEach-Object { ('{0},{1}' -f $_[0],$_[1]) }) -join ' '
                [void]$sb.AppendLine(('<polygon points="{0}" fill="{1}" stroke="{2}" stroke-width="{3}"/>' -f $pairs,$op.Fill,$op.Stroke,$op.StrokeWidth))
            }
            marker {
                $s = $op.Size
                switch ($op.Shape) {
                    circle { [void]$sb.AppendLine(('<circle cx="{0}" cy="{1}" r="{2}" fill="{3}" stroke="{4}" stroke-width="{5}"/>' -f $op.X,$op.Y,($s/2),$op.Fill,$op.Stroke,$op.StrokeWidth)) }
                    square { [void]$sb.AppendLine(('<rect x="{0}" y="{1}" width="{2}" height="{2}" fill="{3}" stroke="{4}" stroke-width="{5}"/>' -f ($op.X-$s/2),($op.Y-$s/2),$s,$op.Fill,$op.Stroke,$op.StrokeWidth)) }
                    diamond { $pts=('{0},{1} {2},{3} {4},{5} {6},{7}' -f $op.X,($op.Y-$s/2),($op.X+$s/2),$op.Y,$op.X,($op.Y+$s/2),($op.X-$s/2),$op.Y); [void]$sb.AppendLine(('<polygon points="{0}" fill="{1}" stroke="{2}" stroke-width="{3}"/>' -f $pts,$op.Fill,$op.Stroke,$op.StrokeWidth)) }
                    triangle { $pts=('{0},{1} {2},{3} {4},{5}' -f $op.X,($op.Y-$s/2),($op.X+$s/2),($op.Y+$s/2),($op.X-$s/2),($op.Y+$s/2)); [void]$sb.AppendLine(('<polygon points="{0}" fill="{1}" stroke="{2}" stroke-width="{3}"/>' -f $pts,$op.Fill,$op.Stroke,$op.StrokeWidth)) }
                    cross { [void]$sb.AppendLine(('<line x1="{0}" y1="{1}" x2="{2}" y2="{3}" stroke="{4}" stroke-width="{5}"/><line x1="{6}" y1="{7}" x2="{8}" y2="{9}" stroke="{4}" stroke-width="{5}"/>' -f ($op.X-$s/2),$op.Y,($op.X+$s/2),$op.Y,$op.Stroke,$op.StrokeWidth, $op.X,($op.Y-$s/2),$op.X,($op.Y+$s/2)))
                }
            }
        }
    }
    }
    [void]$sb.AppendLine('</svg>')
    [System.IO.File]::WriteAllText($Path,$sb.ToString(),[System.Text.UTF8Encoding]::new($false))
}
function Write-Png([string]$Path,[int]$W,[int]$H) {
    $bmp = [System.Drawing.Bitmap]::new($W,$H,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $bmp.SetResolution(300,300)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit
    $g.Clear([System.Drawing.ColorTranslator]::FromHtml($script:Colors.Background))
    foreach ($op in $script:Ops) {
        switch ($op.Kind) {
            rect {
                $brush=[System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($op.Fill))
                $g.FillRectangle($brush,[single]$op.X,[single]$op.Y,[single]$op.W,[single]$op.H); $brush.Dispose()
                if ($op.Stroke -ne 'none' -and $op.StrokeWidth -gt 0) { $pen=[System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml($op.Stroke),[single]$op.StrokeWidth); $g.DrawRectangle($pen,[single]$op.X,[single]$op.Y,[single]$op.W,[single]$op.H); $pen.Dispose() }
            }
            line {
                $pen=[System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml($op.Color),[single]$op.Width)
                if ($op.Dash -eq 'dash') { $pen.DashStyle=[System.Drawing.Drawing2D.DashStyle]::Dash }
                $g.DrawLine($pen,[single]$op.X1,[single]$op.Y1,[single]$op.X2,[single]$op.Y2); $pen.Dispose()
            }
            text {
                $style=if ($op.Weight -eq 'bold') {[System.Drawing.FontStyle]::Bold} else {[System.Drawing.FontStyle]::Regular}
                $font=[System.Drawing.Font]::new('Segoe UI',[single]$op.Size,$style,[System.Drawing.GraphicsUnit]::Pixel)
                $brush=[System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($op.Color))
                $fmt=[System.Drawing.StringFormat]::new()
                $fmt.Alignment=switch ($op.Align) { center {[System.Drawing.StringAlignment]::Center} right {[System.Drawing.StringAlignment]::Far} default {[System.Drawing.StringAlignment]::Near} }
                $fmt.LineAlignment=[System.Drawing.StringAlignment]::Near
                $g.DrawString([string]$op.Text,$font,$brush,[System.Drawing.PointF]::new([single]$op.X,[single]$op.Y),$fmt)
                $font.Dispose(); $brush.Dispose(); $fmt.Dispose()
            }
            circle {
                $brush=[System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($op.Fill))
                $g.FillEllipse($brush,[single]($op.X-$op.R),[single]($op.Y-$op.R),[single](2*$op.R),[single](2*$op.R)); $brush.Dispose()
                $pen=[System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml($op.Stroke),[single]$op.StrokeWidth)
                $g.DrawEllipse($pen,[single]($op.X-$op.R),[single]($op.Y-$op.R),[single](2*$op.R),[single](2*$op.R)); $pen.Dispose()
            }
            polygon {
                $points=@(); foreach($pt in $op.Points){$points+=,[System.Drawing.PointF]::new([single]$pt[0],[single]$pt[1])}
                $brush=[System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($op.Fill))
                $g.FillPolygon($brush,[System.Drawing.PointF[]]$points); $brush.Dispose()
                if ($op.Stroke -ne 'none' -and $op.StrokeWidth -gt 0) { $pen=[System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml($op.Stroke),[single]$op.StrokeWidth); $g.DrawPolygon($pen,[System.Drawing.PointF[]]$points); $pen.Dispose() }
            }
            marker {
                $s=[single]$op.Size; $x=[single]$op.X; $y=[single]$op.Y
                $fill=[System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($op.Fill))
                $pen=[System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml($op.Stroke),[single]$op.StrokeWidth)
                switch ($op.Shape) {
                    circle { $g.FillEllipse($fill,($x-$s/2),($y-$s/2),$s,$s); $g.DrawEllipse($pen,($x-$s/2),($y-$s/2),$s,$s) }
                    square { $g.FillRectangle($fill,($x-$s/2),($y-$s/2),$s,$s); $g.DrawRectangle($pen,($x-$s/2),($y-$s/2),$s,$s) }
                    diamond { $pts=[System.Drawing.PointF[]]@([System.Drawing.PointF]::new($x,($y-$s/2)),[System.Drawing.PointF]::new(($x+$s/2),$y),[System.Drawing.PointF]::new($x,($y+$s/2)),[System.Drawing.PointF]::new(($x-$s/2),$y)); $g.FillPolygon($fill,$pts); $g.DrawPolygon($pen,$pts) }
                    triangle { $pts=[System.Drawing.PointF[]]@([System.Drawing.PointF]::new($x,($y-$s/2)),[System.Drawing.PointF]::new(($x+$s/2),($y+$s/2)),[System.Drawing.PointF]::new(($x-$s/2),($y+$s/2))); $g.FillPolygon($fill,$pts); $g.DrawPolygon($pen,$pts) }
                    cross { $g.DrawLine($pen,($x-$s/2),$y,($x+$s/2),$y); $g.DrawLine($pen,$x,($y-$s/2),$x,($y+$s/2)) }
                }
                $fill.Dispose(); $pen.Dispose()
            }
        }
    }
    $g.Dispose()
    $bmp.Save($Path,[System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
}
function Export-Figure([string]$Name,[int]$W,[int]$H) {
    Write-Svg (Join-Path $OutputDir ($Name + '.svg')) $W $H
    Write-Png (Join-Path $OutputDir ($Name + '.png')) $W $H
}
function Add-NumberAxis([double]$Left,[double]$Right,[double]$Top,[double]$Bottom,[double]$Min,[double]$Max,[int]$Ticks = 4,[int]$Digits = 2) {
    for ($i=0; $i -le $Ticks; $i++) {
        $v=$Min+(($Max-$Min)*$i/$Ticks); $x=MapX $v $Min $Max $Left $Right
        Add-Line $x $Top $x $Bottom $script:Colors.Grid 1
        Add-Text $x ($Bottom+12) (Fmt $v $Digits) 16 $script:Colors.Gray 'normal' 'center'
    }
}

# Read only validated Wave 2 analysis tables and the approved dataset.
$trendByKey = @{
    poverty = Get-TrendRows 'poverty'; education = Get-TrendRows 'education'; health = Get-TrendRows 'health'
}
$ranking = Csv 'regional_ranking.csv'
$growth = Csv 'regional_growth.csv'
$gaps = Csv 'regional_gap.csv'
$pooled = Csv 'pooled_correlation.csv'
$sensitivity = Csv 'correlation_sensitivity.csv'
$data = @(Import-Csv -LiteralPath $DatasetPath)
$obsMap=@{}
foreach($r in $data) {
    $key=('{0}|{1}' -f $r.kabupaten_kota,$r.tahun)
    if (-not $obsMap.ContainsKey($key)) { $obsMap[$key]=[ordered]@{region=$r.kabupaten_kota; year=[int]$r.tahun} }
    $v=Num $r.nilai
    switch -regex ($r.indikator) {
        '^Persentase Penduduk Miskin$' { $obsMap[$key].poverty=$v; break }
        '^Rata-rata Lama Sekolah' { $obsMap[$key].education=$v; break }
        '^Umur Harapan Hidup' { $obsMap[$key].health=$v; break }
    }
}
$observations=@($obsMap.Values | Sort-Object year,region)
if ($observations.Count -ne 75) { throw "Scatter source should have 75 region-year pairs; got $($observations.Count)" }

# 01 — Three annual trend panels and simple-mean cards.
$script:Ops.Clear(); $W=1920; $H=2100
Header $W 'Tiga indikator pembangunan di Lampung' 'Perkembangan 2021–2025 • mean sederhana 15 kabupaten/kota'
Add-Text 74 166 'Kartu dan garis menunjukkan rata-rata aritmetika wilayah; bukan agregat Provinsi berbobot penduduk.' 17 $script:Colors.Gray
$cardX=@(72, 692, 1312); $cardW=536
for($i=0;$i -lt 3;$i++){
    $d=$script:IndicatorDefs[$i]; $rows=$trendByKey[$d.Key]; $r21=$rows|Where-Object {[int]$_.tahun -eq 2021}; $r25=$rows|Where-Object {[int]$_.tahun -eq 2025}
    $mean25=Num $r25.mean; $delta=$mean25-(Num $r21.mean)
    Add-Panel $cardX[$i] 205 $cardW 160
    $accent=if($d.Key -eq 'health'){$script:Colors.AccessibleAmber}else{$d.Color}
    Add-Rect ($cardX[$i]+1) 206 8 158 $accent
    Add-Text ($cardX[$i]+28) 226 $d.Short 22 $script:Colors.Navy 'bold'
    Add-Text ($cardX[$i]+28) 266 ('Mean 2025: {0} {1}' -f (Fmt $mean25 2),$(if($d.Key -eq 'poverty'){'%'}else{'tahun'})) 20 $script:Colors.Text
    $deltaText=if($d.Key -eq 'poverty'){('{0} pp' -f (Fmt $delta 2))}else{('{0} tahun' -f (Fmt $delta 2))}
    Add-Text ($cardX[$i]+28) 305 ('Perubahan mean 2021–2025: {0}' -f $deltaText) 18 $script:Colors.Text
}
$panelY=395; $panelH=510
for($i=0;$i -lt 3;$i++){
    $d=$script:IndicatorDefs[$i]; $rows=$trendByKey[$d.Key]; $py=$panelY+$i*($panelH+20)
    $lineColor=if($d.Key -eq 'health'){$script:Colors.AccessibleAmber}else{$d.Color}
    Add-Panel 72 $py 1776 $panelH
    Add-Text 98 ($py+20) ($d.Full) 25 $script:Colors.Navy 'bold'
    Add-Text 100 ($py+56) ('Mean sederhana dan rentang observasi wilayah • {0} • 2021–2025' -f $d.Unit) 17 $script:Colors.Gray
    $left=290; $right=1705; $top=$py+105; $bottom=$py+414
    $vals=@(); foreach($r in $rows){$vals+= (Num $r.minimum); $vals+= (Num $r.maksimum)}
    $lo=($vals|Measure-Object -Minimum).Minimum; $hi=($vals|Measure-Object -Maximum).Maximum; $pad=($hi-$lo)*0.12
    if($pad -le 0){$pad=0.1}; $lo-=$pad; $hi+=$pad
    for($t=0;$t -le 3;$t++){
        $v=$lo+(($hi-$lo)*$t/3); $y=MapY $v $lo $hi $top $bottom
        Add-Line $left $y $right $y $script:Colors.Grid 1
        Add-Text ($left-18) ($y-10) (Fmt $v 2) 15 $script:Colors.Gray 'normal' 'right'
    }
    $upper=@(); $lower=@(); $means=@()
    for($j=0;$j -lt $rows.Count;$j++){
        $x=$left+(($right-$left)*$j/4); $means+=,[double](MapY (Num $rows[$j].mean) $lo $hi $top $bottom)
        $upper+=,@($x,(MapY (Num $rows[$j].maksimum) $lo $hi $top $bottom))
        $lower+=,@($x,(MapY (Num $rows[$j].minimum) $lo $hi $top $bottom))
        Add-Text $x ($bottom+12) ([string]$rows[$j].tahun) 17 $script:Colors.Text 'normal' 'center'
    }
    $bandPoints=@(); foreach($p in $upper){$bandPoints+=,@($p[0],$p[1])}; for($j=$lower.Count-1;$j -ge 0;$j--){$p=$lower[$j];$bandPoints+=,@($p[0],$p[1])}
    Add-Polygon $bandPoints $d.Soft
    # Grid is redrawn over the range band for legibility.
    for($t=0;$t -le 3;$t++){$v=$lo+(($hi-$lo)*$t/3);$y=MapY $v $lo $hi $top $bottom;Add-Line $left $y $right $y $script:Colors.Grid 1}
    for($j=0;$j -lt 4;$j++){$x1=$left+(($right-$left)*$j/4);$x2=$left+(($right-$left)*($j+1)/4);Add-Line $x1 $means[$j] $x2 $means[$j+1] $lineColor 5}
    for($j=0;$j -lt 5;$j++){$x=$left+(($right-$left)*$j/4);Add-Circle $x $means[$j] 7 $d.Color $script:Colors.White 2}
    Add-Text 1240 ($py+451) 'Ruang berwarna: min–maks observasi wilayah (bukan interval kepercayaan)' 15 $script:Colors.Gray
}
Footer $W $H 'Sumber: dataset BPS Lampung tervalidasi; ringkasan tahunan Wave 2B. Mean sederhana 15 kabupaten/kota. Kemiskinan: periode pembanding Maret; RLS: Metode Baru; UHH: LF SP2020.'
Export-Figure '01_overview_trends' $W $H

# 02 — 2025 regional rank dot plots, independently scaled.
$script:Ops.Clear(); $W=2200; $H=2320
Header $W 'Perbandingan 15 kabupaten/kota pada 2025' 'Peringkat ditampilkan terpisah untuk setiap indikator; skala tiap panel berbeda.'
Add-Text 74 166 'Angka 1 menunjukkan arah peringkat proyek: kemiskinan terendah; RLS dan UHH tertinggi.' 17 $script:Colors.Gray
$panelStart=205; $ph=640
foreach($d in $script:IndicatorDefs){
    $py=$panelStart
    $rows=@($ranking|Where-Object {$_.indikator -eq $d.Full -and [int]$_.tahun -eq 2025}|Sort-Object {[double]$_.peringkat})
    if($rows.Count -ne 15){throw "Ranking 2025 $($d.Short) is not 15 rows"}
    Add-Panel 72 $py 2056 $ph
    Add-Text 100 ($py+20) ($d.Full) 25 $script:Colors.Navy 'bold'
    $direction=if($d.Key -eq 'poverty'){'Rank 1 = nilai terendah'}else{'Rank 1 = nilai tertinggi'}
    Add-Text 100 ($py+55) ($direction + ' • dot plot, 2025 • ' + $d.Unit) 17 $script:Colors.Gray
    $values=@($rows|ForEach-Object {[double]$_.nilai}); $vmin=($values|Measure-Object -Minimum).Minimum; $vmax=($values|Measure-Object -Maximum).Maximum
    $pad=($vmax-$vmin)*0.12; if($pad -le 0){$pad=0.1}; $lo=$vmin-$pad; $hi=$vmax+$pad
    $left=520; $right=1925; $top=$py+105; $bottom=$py+565; $rowH=30.4
    Add-NumberAxis $left $right $top ($py+540) $lo $hi 4 2
    for($i=0;$i -lt $rows.Count;$i++){
        $r=$rows[$i]; $y=$top+12+$i*$rowH; $v=[double]$r.nilai; $x=MapX $v $lo $hi $left $right
        $rankFmt=([double]$r.peringkat).ToString('0.##',[Globalization.CultureInfo]::InvariantCulture)
        Add-Text 105 ($y-10) ('{0,4}  {1}' -f $rankFmt,$r.kabupaten_kota) 18 $script:Colors.Text
        Add-Line $left $y $x $y $d.Soft 5
        Add-Circle $x $y 7 $d.Color $script:Colors.Navy 2
        $labelX=[Math]::Min($x+15,2110); $align=if($x+110 -gt 2110){'right'}else{'left'}
        Add-Text $labelX ($y-10) (Fmt $v 2) 17 $script:Colors.Navy 'bold' $align
    }
    $panelStart+=$ph+20
}
Footer $W $H 'Sumber: data/analysis/regional_ranking.csv dan dataset utama. Ranking average rank jika terdapat nilai seri. Skala dan satuan tidak dibandingkan lintas-panel.'
Export-Figure '02_regional_ranking_2025' $W $H

# 03 — Absolute 2021–2025 changes, with zero reference.
$script:Ops.Clear(); $W=2200; $H=2100
Header $W 'Perubahan nilai menurut kabupaten/kota' 'Nilai akhir 2025 dikurangi nilai awal 2021 • perubahan kemiskinan dalam poin persentase'
Add-Text 74 166 'Perubahan indikator bersifat deskriptif dan tidak mengidentifikasi sebab atau dampak kebijakan.' 17 $script:Colors.Gray
$panelStart=205; $ph=570
foreach($d in $script:IndicatorDefs){
    $rows=@($growth|Where-Object indikator -eq $d.Full)
    if($rows.Count -ne 15){throw "Growth $($d.Short) is not 15 rows"}
    if($d.Key -eq 'poverty'){$rows=@($rows|Sort-Object {[double]$_.perubahan_absolut})}
    else{$rows=@($rows|Sort-Object {[double]$_.perubahan_absolut} -Descending)}
    $py=$panelStart; Add-Panel 72 $py 2056 $ph
    $lineColor=if($d.Key -eq 'health'){$script:Colors.AccessibleAmber}else{$d.Color}
    Add-Text 100 ($py+18) ($d.Short + ' • perubahan absolut 2021–2025') 25 $script:Colors.Navy 'bold'
    Add-Text 100 ($py+52) ('Satuan perubahan: ' + $d.ChangeUnit + ' • garis tegak = nol') 17 $script:Colors.Gray
    $maxAbs=([Math]::Abs((@($rows|ForEach-Object {[double]$_.perubahan_absolut})|Measure-Object -Maximum).Maximum))
    $maxNeg=[Math]::Abs((@($rows|ForEach-Object {[double]$_.perubahan_absolut})|Measure-Object -Minimum).Minimum)
    if($maxNeg -gt $maxAbs){$maxAbs=$maxNeg}; $limit=$maxAbs*1.2; if($limit -le 0){$limit=1}
    $left=520; $right=1925; $top=$py+100; $rowH=29; $zero=MapX 0 (-$limit) $limit $left $right
    Add-Line $zero $top $zero ($py+535) $script:Colors.Navy 3
    foreach($tick in @(-$limit,(-$limit/2),0,($limit/2),$limit)){
        $x=MapX $tick (-$limit) $limit $left $right
        if($tick -ne 0){Add-Line $x $top $x ($py+535) $script:Colors.Grid 1}
        Add-Text $x ($py+540) (Fmt $tick 2) 15 $script:Colors.Gray 'normal' 'center'
    }
    for($i=0;$i -lt $rows.Count;$i++){
        $r=$rows[$i]; $change=[double]$r.perubahan_absolut; $y=$top+12+$i*$rowH; $x=MapX $change (-$limit) $limit $left $right
        Add-Text 105 ($y-10) $r.kabupaten_kota 18 $script:Colors.Text
        Add-Line $zero $y $x $y $lineColor 4
        Add-Circle $x $y 6 $d.Color $script:Colors.Navy 2
        $tx=if($change -ge 0){$x+12}else{$x-12}; $ta=if($change -ge 0){'left'}else{'right'}
        Add-Text $tx ($y-10) (Fmt $change 2) 16 $script:Colors.Navy 'bold' $ta
    }
    $panelStart+=$ph+18
}
Footer $W $H 'Sumber: data/analysis/regional_growth.csv. Perubahan kemiskinan = poin persentase; RLS dan UHH LF SP2020 = tahun. Urutan wilayah mengikuti perubahan indikator pada panel masing-masing.'
Export-Figure '03_regional_change_2021_2025' $W $H

# 04 — Annual max–min regional range.
$script:Ops.Clear(); $W=1900; $H=1530
Header $W 'Rentang nilai antarwilayah' 'Selisih maksimum dan minimum dari 15 kabupaten/kota setiap tahun • 2021–2025'
Add-Text 74 166 'Rentang ini deskriptif, bukan ukuran ketimpangan formal.' 17 $script:Colors.Gray
$panelStart=205; $ph=385
foreach($d in $script:IndicatorDefs){
    $rows=@($gaps|Where-Object indikator -eq $d.Full|Sort-Object {[int]$_.tahun})
    if($rows.Count -ne 5){throw "Gap $($d.Short) is not five annual rows"}
    $py=$panelStart; Add-Panel 72 $py 1756 $ph
    $lineColor=if($d.Key -eq 'health'){$script:Colors.AccessibleAmber}else{$d.Color}
    Add-Text 100 ($py+18) ($d.Short + ' • rentang antarwilayah (' + $d.ChangeUnit + ')') 24 $script:Colors.Navy 'bold'
    $values=@($rows|ForEach-Object {[double]$_.selisih_maksimum_minimum}); $hi=($values|Measure-Object -Maximum).Maximum*1.23; if($hi -le 0){$hi=1}
    $left=280; $right=1600; $top=$py+87; $bottom=$py+302
    for($t=0;$t -le 3;$t++){
        $v=$hi*$t/3; $y=MapY $v 0 $hi $top $bottom
        Add-Line $left $y $right $y $script:Colors.Grid 1
        Add-Text ($left-16) ($y-9) (Fmt $v 2) 15 $script:Colors.Gray 'normal' 'right'
    }
    for($i=0;$i -lt 4;$i++){
        $x1=$left+($right-$left)*$i/4; $x2=$left+($right-$left)*($i+1)/4
        $y1=MapY ([double]$rows[$i].selisih_maksimum_minimum) 0 $hi $top $bottom
        $y2=MapY ([double]$rows[$i+1].selisih_maksimum_minimum) 0 $hi $top $bottom
        Add-Line $x1 $y1 $x2 $y2 $lineColor 5
    }
    for($i=0;$i -lt 5;$i++){
        $x=$left+($right-$left)*$i/4; $v=[double]$rows[$i].selisih_maksimum_minimum; $y=MapY $v 0 $hi $top $bottom
        Add-Marker 'diamond' $x $y 14 $d.Color $script:Colors.Navy 2
        Add-Text $x ($y-27) (Fmt $v 2) 16 $script:Colors.Navy 'bold' 'center'
        Add-Text $x ($bottom+13) ([string]$rows[$i].tahun) 16 $script:Colors.Text 'normal' 'center'
    }
    $panelStart+=$ph+17
}
Footer $W $H 'Sumber: data/analysis/regional_gap.csv. Definisi: nilai maksimum dikurangi nilai minimum pada 15 kabupaten/kota untuk tahun yang sama.'
Export-Figure '04_regional_gap' $W $H

# 05 — Pooled scatter plots; marker shape and color identify year.
$script:Ops.Clear(); $W=2200; $H=2030
Header $W 'Hubungan antarindikator: 75 pasangan wilayah–tahun' 'Scatter pooled 2021–2025 • warna dan bentuk marker menunjukkan tahun'
Add-Text 74 166 'Setiap kabupaten/kota diukur berulang. Korelasi bersifat deskriptif, tidak membuktikan sebab-akibat.' 17 $script:Colors.Gray
$pairs=@(
    [pscustomobject]@{X='poverty';Y='education';XLabel='Persentase Penduduk Miskin (%)';YLabel='RLS Metode Baru (tahun)';Title='Kemiskinan dan RLS'},
    [pscustomobject]@{X='poverty';Y='health';XLabel='Persentase Penduduk Miskin (%)';YLabel='UHH LF SP2020 (tahun)';Title='Kemiskinan dan UHH LF SP2020'},
    [pscustomobject]@{X='education';Y='health';XLabel='RLS Metode Baru (tahun)';YLabel='UHH LF SP2020 (tahun)';Title='RLS Metode Baru dan UHH LF SP2020'}
)
$panelStart=205; $ph=565
foreach($pair in $pairs){
    $xInd=($script:IndicatorDefs|Where-Object Key -eq $pair.X).Full; $yInd=($script:IndicatorDefs|Where-Object Key -eq $pair.Y).Full
    $c=$pooled|Where-Object {$_.x_indicator -eq $xInd -and $_.y_indicator -eq $yInd}|Select-Object -First 1
    if(-not $c){throw "Pooled correlation is missing for $($pair.Title)"}
    $py=$panelStart; Add-Panel 72 $py 2056 $ph
    Add-Text 100 ($py+16) $pair.Title 25 $script:Colors.Navy 'bold'
    Add-Text 100 ($py+50) ('Pearson r = {0}   •   Spearman ρ = {1}   •   n = {2}' -f (Fmt ([double]$c.pearson_r) 3),(Fmt ([double]$c.spearman_rho) 3),$c.n) 17 $script:Colors.Text
    $legendX=1190; Add-Text $legendX ($py+52) 'Tahun:' 16 $script:Colors.Gray
    for($yi=0;$yi -lt 5;$yi++){
        $lx=$legendX+100+$yi*145
        Add-Marker $script:YearShapes[$yi] $lx ($py+62) 13 $script:YearColors[$yi] $script:Colors.Navy 2
        Add-Text ($lx+15) ($py+51) ([string](2021+$yi)) 15 $script:Colors.Text
    }
    $left=350; $right=1935; $top=$py+115; $bottom=$py+445
    $xs=@($observations|ForEach-Object {[double]$_[$pair.X]}); $ys=@($observations|ForEach-Object {[double]$_[$pair.Y]})
    $xmin=($xs|Measure-Object -Minimum).Minimum; $xmax=($xs|Measure-Object -Maximum).Maximum
    $ymin=($ys|Measure-Object -Minimum).Minimum; $ymax=($ys|Measure-Object -Maximum).Maximum
    $xpad=($xmax-$xmin)*0.08; $ypad=($ymax-$ymin)*0.10; $xmin-=$xpad; $xmax+=$xpad; $ymin-=$ypad; $ymax+=$ypad
    for($t=0;$t -le 4;$t++){
        $xval=$xmin+($xmax-$xmin)*$t/4; $x=MapX $xval $xmin $xmax $left $right
        Add-Line $x $top $x $bottom $script:Colors.Grid 1
        Add-Text $x ($bottom+10) (Fmt $xval 2) 15 $script:Colors.Gray 'normal' 'center'
        $yval=$ymin+($ymax-$ymin)*$t/4; $y=MapY $yval $ymin $ymax $top $bottom
        Add-Line $left $y $right $y $script:Colors.Grid 1
        Add-Text ($left-16) ($y-9) (Fmt $yval 2) 15 $script:Colors.Gray 'normal' 'right'
    }
    foreach($o in $observations){
        $yi=[int]$o.year-2021; $x=MapX ([double]$o[$pair.X]) $xmin $xmax $left $right; $y=MapY ([double]$o[$pair.Y]) $ymin $ymax $top $bottom
        Add-Marker $script:YearShapes[$yi] $x $y 12 $script:YearColors[$yi] $script:Colors.Navy 1.5
    }
    Add-Text (($left+$right)/2) ($bottom+42) ('X: ' + $pair.XLabel) 16 $script:Colors.Text 'normal' 'center'
    Add-Text 99 ($py+106) ('Y: ' + $pair.YLabel) 15 $script:Colors.Gray
    Add-Text 100 ($py+500) '75 titik = pasangan wilayah–tahun, bukan 75 wilayah independen.' 15 $script:Colors.Gray
    $panelStart+=$ph+16
}
Footer $W $H 'Sumber: dataset utama dan data/analysis/pooled_correlation.csv. Pearson dan Spearman ditampilkan sebagai ringkasan deskriptif; tidak ada garis tren inferensial.'
Export-Figure '05_indicator_relationships' $W $H

# 06 — Full versus pairwise IQR sensitivity.
$script:Ops.Clear(); $W=2050; $H=1460
Header $W 'Sensitivitas korelasi terhadap observasi berflag IQR' 'Koefisien penuh dibandingkan dengan analisis sensitivitas yang mengecualikan sementara pasangan berflag'
Add-Circle 760 178 8 $script:Colors.Navy $script:Colors.Navy 1; Add-Text 780 166 'Data penuh' 16 $script:Colors.Text
Add-Marker 'square' 965 178 15 $script:Colors.Amber $script:Colors.Navy 2; Add-Text 980 166 'Sensitivitas sementara' 16 $script:Colors.Text
$panelStart=205; $ph=365
foreach($c in $sensitivity){
    $xInd=($script:IndicatorDefs|Where-Object Full -eq $c.x_indicator).Short
    $yInd=($script:IndicatorDefs|Where-Object Full -eq $c.y_indicator).Short
    $title=($xInd + ' — ' + $yInd)
    $py=$panelStart; Add-Panel 72 $py 1906 $ph
    Add-Text 100 ($py+16) $title 23 $script:Colors.Navy 'bold'
    Add-Text 100 ($py+48) ('n penuh {0} → sensitivitas {1} • {2} pasangan berflag dikecualikan sementara' -f $c.n_full,$c.n_after_excluding_pairwise_iqr_flags,$c.excluded_observation_count) 16 $script:Colors.Gray
    $left=475; $right=1710; $top=$py+100; $bottom=$py+276; $lo=-0.6; $hi=0.8
    foreach($tick in @(-0.5,0,0.5)){
        $x=MapX $tick $lo $hi $left $right
        Add-Line $x $top $x $bottom $(if($tick -eq 0){$script:Colors.Navy}else{$script:Colors.Grid}) $(if($tick -eq 0){3}else{1})
        Add-Text $x ($bottom+5) (Fmt $tick 1) 15 $script:Colors.Gray 'normal' 'center'
    }
    $metrics=@(
        [pscustomobject]@{Name='Pearson r';Full=[double]$c.pearson_full;Sens=[double]$c.pearson_sensitivity;Y=$py+132},
        [pscustomobject]@{Name='Spearman ρ';Full=[double]$c.spearman_full;Sens=[double]$c.spearman_sensitivity;Y=$py+220}
    )
    foreach($m in $metrics){
        $xf=MapX $m.Full $lo $hi $left $right; $xs=MapX $m.Sens $lo $hi $left $right; $y=$m.Y
        Add-Text 110 ($y-11) $m.Name 17 $script:Colors.Text 'bold'
        Add-Line $xf $y $xs $y $script:Colors.Gray 2
        Add-Circle $xf $y 8 $script:Colors.Navy $script:Colors.Navy 1
        Add-Marker 'square' $xs $y 15 $script:Colors.Amber $script:Colors.Navy 2
        Add-Text $xf ($y-31) (Fmt $m.Full 3) 15 $script:Colors.Navy 'bold' 'center'
        Add-Text $xs ($y+12) (Fmt $m.Sens 3) 15 $script:Colors.Navy 'bold' 'center'
    }
    if($c.x_indicator -eq 'Persentase Penduduk Miskin' -and $c.y_indicator -eq 'Rata-rata Lama Sekolah (Metode Baru)'){
        Add-Text 1450 ($py+318) 'Pearson berbalik tanda; analisis sensitivitas bukan hasil utama.' 15 $script:Colors.Navy 'bold' 'right'
    }
    $panelStart+=$ph+14
}
Footer $W $H 'Sumber: data/analysis/correlation_sensitivity.csv. Data penuh tetap hasil utama; flag IQR bukan bukti kesalahan dan tidak mengubah dataset.'
Export-Figure '06_correlation_sensitivity' $W $H

Write-Output ("Generated static PNG/SVG figures in {0}" -f $OutputDir)
