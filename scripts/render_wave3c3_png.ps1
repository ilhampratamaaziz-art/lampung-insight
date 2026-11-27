$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

Add-Type -AssemblyName System.Drawing

$ScratchDir = 'C:\Users\LENOVO\.gemini\antigravity\brain\3e30ec49-745c-4eb5-958f-f05803c29382\scratch'
$Slugs = @('poverty_choropleth_2025', 'education_choropleth_2025', 'health_choropleth_2025')

function New-RoundedRectPath([single]$X, [single]$Y, [single]$W, [single]$H, [single]$R) {
    $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
    if ($R -le 0.1) {
        $path.AddRectangle([System.Drawing.RectangleF]::new($X, $Y, $W, $H))
        return $path
    }
    $d = [single]($R * 2.0)
    $path.AddArc($X, $Y, $d, $d, 180, 90)
    $path.AddArc(($X + $W - $d), $Y, $d, $d, 270, 90)
    $path.AddArc(($X + $W - $d), ($Y + $H - $d), $d, $d, 0, 90)
    $path.AddArc($X, ($Y + $H - $d), $d, $d, 90, 90)
    $path.CloseFigure()
    return $path
}

foreach ($slug in $Slugs) {
    $scenePath = Join-Path $ScratchDir ($slug + '_scene.json')
    $scene = Get-Content -LiteralPath $scenePath -Raw -Encoding UTF8 | ConvertFrom-Json
    $W = [int]$scene.width
    $H = [int]$scene.height

    $bmp = [System.Drawing.Bitmap]::new($W, $H, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $bmp.SetResolution(300.0, 300.0)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit
    $g.Clear([System.Drawing.ColorTranslator]::FromHtml([string]$scene.bg))

    foreach ($op in $scene.ops) {
        switch ([string]$op.kind) {
            'rect' {
                $path = New-RoundedRectPath ([single]$op.x) ([single]$op.y) ([single]$op.w) ([single]$op.h) ([single]$op.rx)
                $brush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml([string]$op.fill))
                $g.FillPath($brush, $path)
                $brush.Dispose()
                if ([string]$op.stroke -ne 'none' -and [double]$op.sw -gt 0) {
                    $pen = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml([string]$op.stroke), [single]$op.sw)
                    $g.DrawPath($pen, $path)
                    $pen.Dispose()
                }
                $path.Dispose()
            }
            'line' {
                $pen = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml([string]$op.color), [single]$op.width)
                if ([string]$op.dash -ne '') {
                    $pen.DashPattern = [single[]]@(5.0, 5.0)
                }
                $g.DrawLine($pen, [single]$op.x1, [single]$op.y1, [single]$op.x2, [single]$op.y2)
                $pen.Dispose()
            }
            'polyline' {
                $pts = [System.Collections.Generic.List[System.Drawing.PointF]]::new()
                foreach ($p in $op.pts) {
                    [void]$pts.Add([System.Drawing.PointF]::new([single]$p[0], [single]$p[1]))
                }
                $pen = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml([string]$op.color), [single]$op.width)
                $pen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
                $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
                $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
                $g.DrawLines($pen, $pts.ToArray())
                $pen.Dispose()
            }
            'circle' {
                $cx = [single]$op.cx; $cy = [single]$op.cy; $r = [single]$op.r
                $brush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml([string]$op.fill))
                $g.FillEllipse($brush, ($cx - $r), ($cy - $r), (2.0 * $r), (2.0 * $r))
                $brush.Dispose()
                if ([string]$op.stroke -ne 'none' -and [double]$op.sw -gt 0) {
                    $pen = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml([string]$op.stroke), [single]$op.sw)
                    $g.DrawEllipse($pen, ($cx - $r), ($cy - $r), (2.0 * $r), (2.0 * $r))
                    $pen.Dispose()
                }
            }
            'multipolygon' {
                $gp = [System.Drawing.Drawing2D.GraphicsPath]::new([System.Drawing.Drawing2D.FillMode]::Alternate)
                foreach ($poly in $op.polys) {
                    foreach ($ring in $poly) {
                        $pts = [System.Collections.Generic.List[System.Drawing.PointF]]::new()
                        $limit = if ($ring.Count -gt 3) { $ring.Count - 1 } else { $ring.Count }
                        for ($idx = 0; $idx -lt $limit; $idx++) {
                            $pt = $ring[$idx]
                            [void]$pts.Add([System.Drawing.PointF]::new([single]$pt[0], [single]$pt[1]))
                        }
                        if ($pts.Count -ge 3) {
                            $gp.StartFigure()
                            $gp.AddPolygon($pts.ToArray())
                        }
                    }
                }
                $brush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml([string]$op.fill))
                $g.FillPath($brush, $gp)
                $brush.Dispose()
                if ([string]$op.stroke -ne 'none' -and [double]$op.sw -gt 0) {
                    $pen = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml([string]$op.stroke), [single]$op.sw)
                    $pen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
                    $g.DrawPath($pen, $gp)
                    $pen.Dispose()
                }
                $gp.Dispose()
            }
            'text' {
                $style = if ([string]$op.weight -eq 'bold') { [System.Drawing.FontStyle]::Bold } else { [System.Drawing.FontStyle]::Regular }
                $font = [System.Drawing.Font]::new('Segoe UI', [single]$op.size, $style, [System.Drawing.GraphicsUnit]::Pixel)
                $brush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml([string]$op.color))
                $fmt = [System.Drawing.StringFormat]::new([System.Drawing.StringFormat]::GenericTypographic)
                $fmt.FormatFlags = $fmt.FormatFlags -bor [System.Drawing.StringFormatFlags]::MeasureTrailingSpaces
                $fmt.Alignment = switch ([string]$op.align) {
                    'center' { [System.Drawing.StringAlignment]::Center }
                    'right'  { [System.Drawing.StringAlignment]::Far }
                    default  { [System.Drawing.StringAlignment]::Near }
                }
                $fmt.LineAlignment = [System.Drawing.StringAlignment]::Near
                $g.DrawString([string]$op.text, $font, $brush, [System.Drawing.PointF]::new([single]$op.x, [single]$op.y), $fmt)
                $font.Dispose(); $brush.Dispose(); $fmt.Dispose()
            }
        }
    }

    $g.Dispose()
    $outPng = [string]$scene.png_path
    $bmp.Save($outPng, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    Write-Output "Rendered 300-DPI PNG: $outPng"
}
