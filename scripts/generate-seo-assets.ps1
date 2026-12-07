$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class SmoothGlowRenderer {
    public static void ApplyWarmGlows(Bitmap bmp, int[] cx, int[] cy, float[] rx, float[] ry, float[] alpha) {
        int w = bmp.Width;
        int h = bmp.Height;
        BitmapData data = bmp.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
        int bytes = Math.Abs(data.Stride) * h;
        byte[] buf = new byte[bytes];
        Marshal.Copy(data.Scan0, buf, 0, bytes);

        int count = cx.Length;
        for (int y = 0; y < h; y++) {
            int rowOffset = y * data.Stride;
            for (int x = 0; x < w; x++) {
                float totalA = 0f;
                for (int k = 0; k < count; k++) {
                    float dx = (x - cx[k]) / rx[k];
                    float dy = (y - cy[k]) / ry[k];
                    float d2 = dx * dx + dy * dy;
                    if (d2 < 1.0f) {
                        float t = 1.0f - (float)Math.Sqrt(d2);
                        float smooth = t * t * (3.0f - 2.0f * t);
                        totalA += alpha[k] * smooth;
                    }
                }
                if (totalA > 0f) {
                    if (totalA > 1f) totalA = 1f;
                    // Deterministic IGN (interleaved gradient noise) for zero 8-bit banding
                    float noise = ((52.9829189f * ((0.06711056f * x + 0.00583715f * y) % 1.0f)) % 1.0f) - 0.5f;
                    int idx = rowOffset + x * 4;
                    float b = buf[idx] + (22f - buf[idx]) * totalA + noise;
                    float g = buf[idx + 1] + (90f - buf[idx + 1]) * totalA + noise;
                    float r = buf[idx + 2] + (255f - buf[idx + 2]) * totalA + noise;
                    buf[idx] = (byte)Math.Max(0, Math.Min(255, Math.Round(b)));
                    buf[idx + 1] = (byte)Math.Max(0, Math.Min(255, Math.Round(g)));
                    buf[idx + 2] = (byte)Math.Max(0, Math.Min(255, Math.Round(r)));
                }
            }
        }
        Marshal.Copy(buf, 0, data.Scan0, bytes);
        bmp.UnlockBits(data);
    }
}
"@

$repoRoot = Split-Path -Parent $PSScriptRoot
$publicDir = Join-Path $repoRoot "public"

if (-not (Test-Path $publicDir)) {
    throw "No se encontro el directorio public: $publicDir"
}

function New-RoundedRectPath {
    param(
        [float]$X,
        [float]$Y,
        [float]$Width,
        [float]$Height,
        [float]$Radius
    )

    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $Radius * 2.0
    if ($d -gt $Width) { $d = $Width }
    if ($d -gt $Height) { $d = $Height }

    $path.AddArc($X, $Y, $d, $d, 180, 90)
    $path.AddArc($X + $Width - $d, $Y, $d, $d, 270, 90)
    $path.AddArc($X + $Width - $d, $Y + $Height - $d, $d, $d, 0, 90)
    $path.AddArc($X, $Y + $Height - $d, $d, $d, 90, 90)
    $path.CloseFigure()
    return $path
}

function Set-HighQualityGraphics {
    param([System.Drawing.Graphics]$Graphics)
    $Graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $Graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $Graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $Graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $Graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
}

function New-BrandIconBitmap {
    param([int]$Size)

    $bmp = New-Object System.Drawing.Bitmap($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    Set-HighQualityGraphics -Graphics $g
    $g.Clear([System.Drawing.Color]::Transparent)

    $coal = [System.Drawing.ColorTranslator]::FromHtml("#07090a")
    $border = [System.Drawing.ColorTranslator]::FromHtml("#262a2c")
    $orange = [System.Drawing.ColorTranslator]::FromHtml("#ff5a16")
    $paper = [System.Drawing.ColorTranslator]::FromHtml("#f1eee8")

    $coalBrush = New-Object System.Drawing.SolidBrush($coal)
    $orangeBrush = New-Object System.Drawing.SolidBrush($orange)
    $paperBrush = New-Object System.Drawing.SolidBrush($paper)

    if ($Size -le 16) {
        # High-contrast simplified K.S mark tuned for 16x16 sharpness
        $bgPath = New-RoundedRectPath -X 0.5 -Y 0.5 -Width ($Size - 1) -Height ($Size - 1) -Radius 3.2
        $g.FillPath($coalBrush, $bgPath)
        $borderPen = New-Object System.Drawing.Pen($border, 1.0)
        $g.DrawPath($borderPen, $bgPath)
        $borderPen.Dispose()
        $bgPath.Dispose()

        $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::None
        $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Default

        # Bold pixel-aligned K (cols 2..5, rows 3..12)
        $g.FillRectangle($paperBrush, 2, 3, 2, 10)
        $g.FillRectangle($paperBrush, 4, 6, 1, 4)
        $g.FillRectangle($paperBrush, 5, 3, 1, 3)
        $g.FillRectangle($paperBrush, 5, 10, 1, 3)

        # Orange dot (cols 7..8, rows 11..12) - clean 1px gap from K and S
        $g.FillRectangle($orangeBrush, 7, 11, 2, 2)

        # Bold geometric S (cols 10..13, rows 3..12)
        $g.FillRectangle($paperBrush, 10, 3, 4, 2)
        $g.FillRectangle($paperBrush, 10, 5, 2, 2)
        $g.FillRectangle($paperBrush, 10, 7, 4, 2)
        $g.FillRectangle($paperBrush, 12, 9, 2, 2)
        $g.FillRectangle($paperBrush, 10, 11, 4, 2)
    }
    else {
        $scale = $Size / 240.0
        $m = New-Object System.Drawing.Drawing2D.Matrix
        $m.Scale($scale, $scale)

        $bgPath = New-RoundedRectPath -X 6 -Y 6 -Width 228 -Height 228 -Radius 44
        $bgPath.Transform($m)
        $g.FillPath($coalBrush, $bgPath)

        $strokeW = [Math]::Max(1.0, 8.0 * $scale)
        $borderPen = New-Object System.Drawing.Pen($border, $strokeW)
        $g.DrawPath($borderPen, $bgPath)
        $borderPen.Dispose()
        $bgPath.Dispose()

        # Orange glyphs: <, dot, /, >
        $orangePath = New-Object System.Drawing.Drawing2D.GraphicsPath
        $orangePath.AddPolygon([System.Drawing.PointF[]]@(
            (New-Object System.Drawing.PointF(46, 93)),
            (New-Object System.Drawing.PointF(16, 120)),
            (New-Object System.Drawing.PointF(46, 147)),
            (New-Object System.Drawing.PointF(46, 133)),
            (New-Object System.Drawing.PointF(31, 120)),
            (New-Object System.Drawing.PointF(46, 107))
        ))
        $orangePath.AddEllipse(101.5, 138.5, 15.0, 15.0)
        $orangePath.AddPolygon([System.Drawing.PointF[]]@(
            (New-Object System.Drawing.PointF(183, 86)),
            (New-Object System.Drawing.PointF(195, 86)),
            (New-Object System.Drawing.PointF(179, 154)),
            (New-Object System.Drawing.PointF(167, 154))
        ))
        $orangePath.AddPolygon([System.Drawing.PointF[]]@(
            (New-Object System.Drawing.PointF(194, 93)),
            (New-Object System.Drawing.PointF(224, 120)),
            (New-Object System.Drawing.PointF(194, 147)),
            (New-Object System.Drawing.PointF(194, 133)),
            (New-Object System.Drawing.PointF(209, 120)),
            (New-Object System.Drawing.PointF(194, 107))
        ))
        $orangePath.Transform($m)
        $g.FillPath($orangeBrush, $orangePath)
        $orangePath.Dispose()

        # Paper glyphs: K and S
        $paperPath = New-Object System.Drawing.Drawing2D.GraphicsPath
        $paperPath.AddPolygon([System.Drawing.PointF[]]@(
            (New-Object System.Drawing.PointF(52, 86)),
            (New-Object System.Drawing.PointF(66, 86)),
            (New-Object System.Drawing.PointF(66, 113)),
            (New-Object System.Drawing.PointF(83, 86)),
            (New-Object System.Drawing.PointF(98, 86)),
            (New-Object System.Drawing.PointF(78, 118)),
            (New-Object System.Drawing.PointF(99, 154)),
            (New-Object System.Drawing.PointF(83, 154)),
            (New-Object System.Drawing.PointF(66, 124)),
            (New-Object System.Drawing.PointF(66, 154)),
            (New-Object System.Drawing.PointF(52, 154))
        ))

        $sPath = New-Object System.Drawing.Drawing2D.GraphicsPath
        $sPath.AddBezier(163, 104, 162, 93, 154, 86, 143, 86)
        $sPath.AddBezier(143, 86, 131, 86, 123, 94, 123, 105)
        $sPath.AddBezier(123, 105, 123, 115, 129, 120, 141, 124)
        $sPath.AddLine(141, 124, 146, 126)
        $sPath.AddBezier(146, 126, 152, 128, 154, 131, 154, 135)
        $sPath.AddBezier(154, 135, 154, 140, 150, 143, 143, 143)
        $sPath.AddBezier(143, 143, 136, 143, 132, 140, 131, 134)
        $sPath.AddLine(131, 134, 119, 134)
        $sPath.AddBezier(119, 134, 120, 146, 129, 154, 143, 154)
        $sPath.AddBezier(143, 154, 157, 154, 166, 146, 166, 134)
        $sPath.AddBezier(166, 134, 166, 124, 160, 119, 148, 115)
        $sPath.AddLine(148, 115, 143, 113)
        $sPath.AddBezier(143, 113, 137, 111, 135, 109, 135, 105)
        $sPath.AddBezier(135, 105, 135, 100, 139, 97, 144, 97)
        $sPath.AddBezier(144, 97, 148, 97, 151, 100, 152, 104)
        $sPath.CloseFigure()

        $paperPath.AddPath($sPath, $false)
        $sPath.Dispose()
        $paperPath.Transform($m)
        $g.FillPath($paperBrush, $paperPath)
        $paperPath.Dispose()
        $m.Dispose()
    }

    $coalBrush.Dispose()
    $orangeBrush.Dispose()
    $paperBrush.Dispose()
    $g.Dispose()
    return $bmp
}

function Get-PngBytes {
    param([System.Drawing.Bitmap]$Bitmap)
    $ms = New-Object System.IO.MemoryStream
    $Bitmap.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
    [byte[]]$bytes = $ms.ToArray()
    $ms.Dispose()
    return ,$bytes
}

function Write-MultiSizeIco {
    param(
        [string]$OutputPath,
        [int[]]$Sizes
    )

    $entries = @()
    foreach ($sz in $Sizes) {
        $bmp = New-BrandIconBitmap -Size $sz
        [byte[]]$png = Get-PngBytes -Bitmap $bmp
        $bmp.Dispose()
        $entries += [PSCustomObject]@{
            Size = $sz
            Bytes = $png
        }
    }

    $fs = [System.IO.File]::Open($OutputPath, [System.IO.FileMode]::Create, [System.IO.FileAccess]::Write)
    $bw = New-Object System.IO.BinaryWriter($fs)

    try {
        # ICONDIR (6 bytes)
        $bw.Write([UInt16]0)
        $bw.Write([UInt16]1)
        $bw.Write([UInt16]$entries.Count)

        $offset = 6 + (16 * $entries.Count)
        foreach ($entry in $entries) {
            [byte[]]$payload = $entry.Bytes
            $dimByte = if ($entry.Size -ge 256) { [byte]0 } else { [byte]$entry.Size }
            $bw.Write($dimByte)
            $bw.Write($dimByte)
            $bw.Write([byte]0)
            $bw.Write([byte]0)
            $bw.Write([UInt16]1)
            $bw.Write([UInt16]32)
            $bw.Write([UInt32]$payload.Length)
            $bw.Write([UInt32]$offset)
            $offset += $payload.Length
        }

        foreach ($entry in $entries) {
            [byte[]]$payload = $entry.Bytes
            $bw.Write($payload, 0, $payload.Length)
        }
    }
    finally {
        $bw.Dispose()
        $fs.Dispose()
    }
}

function Draw-RadialGlow {
    param(
        [System.Drawing.Graphics]$Graphics,
        [float]$CenterX,
        [float]$CenterY,
        [float]$RadiusX,
        [float]$RadiusY,
        [int]$Alpha
    )

    $ellipsePath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $ellipsePath.AddEllipse($CenterX - $RadiusX, $CenterY - $RadiusY, $RadiusX * 2, $RadiusY * 2)
    $pgb = New-Object System.Drawing.Drawing2D.PathGradientBrush($ellipsePath)
    $pgb.CenterPoint = New-Object System.Drawing.PointF($CenterX, $CenterY)
    $pgb.CenterColor = [System.Drawing.Color]::FromArgb($Alpha, 255, 90, 22)
    $pgb.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 255, 90, 22))
    $Graphics.FillEllipse($pgb, $CenterX - $RadiusX, $CenterY - $RadiusY, $RadiusX * 2, $RadiusY * 2)
    $pgb.Dispose()
    $ellipsePath.Dispose()
}

function New-OgImage {
    param(
        [string]$OutputPath,
        [string]$PhotoPath
    )

    $width = 1200
    $height = 630

    $bmp = New-Object System.Drawing.Bitmap($width, $height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    Set-HighQualityGraphics -Graphics $g

    # Colors
    $bgCoal = [System.Drawing.ColorTranslator]::FromHtml("#07090a")
    $cardFill = [System.Drawing.ColorTranslator]::FromHtml("#0d1112")
    $barFill = [System.Drawing.ColorTranslator]::FromHtml("#111618")
    $pillFill = [System.Drawing.ColorTranslator]::FromHtml("#151a1d")
    $cardBorder = [System.Drawing.Color]::FromArgb(71, 255, 122, 53)
    $barBottomBorder = [System.Drawing.Color]::FromArgb(20, 255, 255, 255)
    $pillBorder = [System.Drawing.Color]::FromArgb(82, 255, 122, 53)
    $badgeBorder = [System.Drawing.Color]::FromArgb(97, 255, 122, 53)
    $orange = [System.Drawing.ColorTranslator]::FromHtml("#ff5a16")
    $orangeText = [System.Drawing.ColorTranslator]::FromHtml("#ff8a42")
    $paper = [System.Drawing.ColorTranslator]::FromHtml("#f1eee8")
    $muted = [System.Drawing.ColorTranslator]::FromHtml("#a9a39b")
    $bodyMuted = [System.Drawing.ColorTranslator]::FromHtml("#b9b3ab")
    $greenDot = [System.Drawing.ColorTranslator]::FromHtml("#70d954")

    # Background + smooth warm radial glows (zero banding)
    $g.Clear($bgCoal)
    $g.Flush()
    [SmoothGlowRenderer]::ApplyWarmGlows(
        $bmp,
        [int[]]@(940, 140),
        [int[]]@(325, 95),
        [float[]]@(520.0, 400.0),
        [float[]]@(400.0, 290.0),
        [float[]]@(0.14, 0.08)
    )

    # Outer console card (x=44, y=40, w=1112, h=550, r=18)
    $cardX = 44.0
    $cardY = 40.0
    $cardW = 1112.0
    $cardH = 550.0
    $cardPath = New-RoundedRectPath -X $cardX -Y $cardY -Width $cardW -Height $cardH -Radius 18.0
    $cardBrush = New-Object System.Drawing.SolidBrush($cardFill)
    $g.FillPath($cardBrush, $cardPath)
    $cardBrush.Dispose()

    # Subtle glow inside right side of card behind portrait (smoothly dithered on card surface)
    $cardLayer = New-Object System.Drawing.Bitmap($width, $height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $cg = [System.Drawing.Graphics]::FromImage($cardLayer)
    $cg.Clear($cardFill)
    $cg.Dispose()
    [SmoothGlowRenderer]::ApplyWarmGlows(
        $cardLayer,
        [int[]]@(955, 160),
        [int[]]@(325, 120),
        [float[]]@(320.0, 260.0),
        [float[]]@(290.0, 200.0),
        [float[]]@(0.13, 0.05)
    )

    $savedState = $g.Save()
    $g.SetClip($cardPath)
    $g.DrawImageUnscaled($cardLayer, 0, 0)
    $cardLayer.Dispose()

    # Console top bar (height 44px)
    $barBrush = New-Object System.Drawing.SolidBrush($barFill)
    $g.FillRectangle($barBrush, $cardX, $cardY, $cardW, 44.0)
    $barBrush.Dispose()

    $barPen = New-Object System.Drawing.Pen($barBottomBorder, 1.0)
    $g.DrawLine($barPen, $cardX, $cardY + 44.0, $cardX + $cardW, $cardY + 44.0)
    $barPen.Dispose()
    $g.Restore($savedState)

    # Outer card 1px border
    $cardPen = New-Object System.Drawing.Pen($cardBorder, 1.0)
    $g.DrawPath($cardPen, $cardPath)
    $cardPen.Dispose()
    $cardPath.Dispose()

    # Fonts (Pixel unit for exact layout precision)
    $fontBrand = New-Object System.Drawing.Font("Consolas", 16, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $fontUrl = New-Object System.Drawing.Font("Consolas", 14, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $fontStatus = New-Object System.Drawing.Font("Consolas", 13, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $fontName = New-Object System.Drawing.Font("Segoe UI", 52, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $fontAccent = New-Object System.Drawing.Font("Segoe UI", 46, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $fontLead = New-Object System.Drawing.Font("Segoe UI", 21, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $fontPill = New-Object System.Drawing.Font("Segoe UI", 16, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $fontCert = New-Object System.Drawing.Font("Segoe UI", 13.5, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)

    $sfTypo = [System.Drawing.StringFormat]::GenericTypographic.Clone()
    $sfTypo.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap

    $orangeBrush = New-Object System.Drawing.SolidBrush($orange)
    $orangeTextBrush = New-Object System.Drawing.SolidBrush($orangeText)
    $paperBrush = New-Object System.Drawing.SolidBrush($paper)
    $mutedBrush = New-Object System.Drawing.SolidBrush($muted)
    $bodyBrush = New-Object System.Drawing.SolidBrush($bodyMuted)
    $greenBrush = New-Object System.Drawing.SolidBrush($greenDot)
    $pillBrush = New-Object System.Drawing.SolidBrush($pillFill)
    $pillPen = New-Object System.Drawing.Pen($pillBorder, 1.0)

    # Top bar left: <K.S/>
    $bx = 70.0
    $by = 53.0
    $segments = @(
        @{ Text = "<"; Brush = $orangeBrush },
        @{ Text = "K"; Brush = $paperBrush },
        @{ Text = "."; Brush = $orangeBrush },
        @{ Text = "S"; Brush = $paperBrush },
        @{ Text = "/>"; Brush = $orangeBrush }
    )
    foreach ($seg in $segments) {
        $g.DrawString($seg.Text, $fontBrand, $seg.Brush, $bx, $by, $sfTypo)
        $sz = $g.MeasureString($seg.Text, $fontBrand, 500, $sfTypo)
        $bx += $sz.Width
    }

    # Top bar right: isaackmd.github.io/portafolio
    $urlText = "isaackmd.github.io/portafolio"
    $urlSize = $g.MeasureString($urlText, $fontUrl, 600, $sfTypo)
    $g.DrawString($urlText, $fontUrl, $mutedBrush, (1128.0 - $urlSize.Width), 55.0, $sfTypo)

    # Left column (x=92, maxWidth=690)
    $leftX = 92.0
    $maxLeftW = 690.0

    # Status pill
    $dotChar = [char]0x00B7
    $aAcute = [char]0x00E1
    $oAcute = [char]0x00F3
    $statusText = "FULL STACK DEVELOPER $dotChar CLOUD & BACKEND"
    $statusSz = $g.MeasureString($statusText, $fontStatus, 650, $sfTypo)
    $statusPillW = 14.0 + 9.0 + 10.0 + $statusSz.Width + 16.0
    $statusPillH = 34.0
    $statusY = 128.0
    $statusPath = New-RoundedRectPath -X $leftX -Y $statusY -Width $statusPillW -Height $statusPillH -Radius 17.0
    $g.FillPath($pillBrush, $statusPath)
    $g.DrawPath($pillPen, $statusPath)
    $statusPath.Dispose()

    $g.FillEllipse($greenBrush, $leftX + 14.0, $statusY + 12.5, 9.0, 9.0)
    $g.DrawString($statusText, $fontStatus, $orangeTextBrush, $leftX + 33.0, $statusY + 10.0, $sfTypo)

    # Main name & accent
    $g.DrawString("Kevin Isaac S${aAcute}nchez", $fontName, $paperBrush, $leftX - 2.0, 182.0, $sfTypo)
    $g.DrawString("Software & Cloud.", $fontAccent, $orangeBrush, $leftX - 2.0, 246.0, $sfTypo)

    # Concise Spanish value proposition
    $leadText = "APIs, datos relacionales e infraestructura productiva`nde principio a fin."
    $leadRect = New-Object System.Drawing.RectangleF($leftX, 318.0, 680.0, 80.0)
    $sfWrap = New-Object System.Drawing.StringFormat
    $sfWrap.LineAlignment = [System.Drawing.StringAlignment]::Near
    $g.DrawString($leadText, $fontLead, $bodyBrush, $leadRect, $sfWrap)
    $sfWrap.Dispose()

    # Tech pills row (7 pills within 690px)
    $techs = @("React", "TypeScript", ".NET 8", "Node.js", "PostgreSQL", "AWS", "Docker & Linux")
    $pillPadX = 13.0
    $pillH = 36.0
    $pillGap = 9.0
    $pillY = 424.0

    # Measure total width and tune padding/gap if needed so all 7 stay on one clean row
    $measuredWidths = @()
    $totalPillsW = 0.0
    foreach ($t in $techs) {
        $ts = $g.MeasureString($t, $fontPill, 400, $sfTypo)
        $pw = [Math]::Ceiling($ts.Width) + ($pillPadX * 2.0)
        $measuredWidths += $pw
        $totalPillsW += $pw
    }
    $totalPillsW += ($pillGap * ($techs.Count - 1))
    if ($totalPillsW -gt $maxLeftW) {
        $overflow = $totalPillsW - $maxLeftW
        $pillPadX = [Math]::Max(9.0, $pillPadX - ($overflow / ($techs.Count * 2.0)))
        $measuredWidths = @()
        foreach ($t in $techs) {
            $ts = $g.MeasureString($t, $fontPill, 400, $sfTypo)
            $measuredWidths += [Math]::Ceiling($ts.Width) + ($pillPadX * 2.0)
        }
    }

    $px = $leftX
    for ($i = 0; $i -lt $techs.Count; $i++) {
        $t = $techs[$i]
        $pw = $measuredWidths[$i]
        $ts = $g.MeasureString($t, $fontPill, 400, $sfTypo)
        $tpPath = New-RoundedRectPath -X $px -Y $pillY -Width $pw -Height $pillH -Radius 10.0
        $g.FillPath($pillBrush, $tpPath)
        $g.DrawPath($pillPen, $tpPath)
        $tpPath.Dispose()

        $tx = $px + (($pw - $ts.Width) / 2.0)
        $ty = $pillY + (($pillH - $ts.Height) / 2.0)
        $g.DrawString($t, $fontPill, $paperBrush, $tx, $ty, $sfTypo)
        $px += $pw + $pillGap
    }

    # Right column (cx=955, cy=325)
    $cx = 955.0
    $cy = 325.0
    $diam = 250.0
    $radius = $diam / 2.0
    $circleX = $cx - $radius
    $circleY = $cy - $radius

    # Soft orange outer ring
    $ringPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(56, 255, 90, 22), 14.0)
    $g.DrawEllipse($ringPen, $circleX - 7.0, $circleY - 7.0, $diam + 14.0, $diam + 14.0)
    $ringPen.Dispose()

    # Load and crop yo.jpg center-top square into anti-aliased 250x250 circle
    $srcImg = [System.Drawing.Image]::FromFile($PhotoPath)
    try {
        $side = [Math]::Min($srcImg.Width, $srcImg.Height)
        $srcX = [Math]::Floor(($srcImg.Width - $side) / 2.0)
        $srcY = 0

        $circlePath = New-Object System.Drawing.Drawing2D.GraphicsPath
        $circlePath.AddEllipse($circleX, $circleY, $diam, $diam)

        $clipState = $g.Save()
        $g.SetClip($circlePath)
        $destRect = New-Object System.Drawing.RectangleF($circleX, $circleY, $diam, $diam)
        $srcRect = New-Object System.Drawing.RectangleF($srcX, $srcY, $side, $side)
        $g.DrawImage($srcImg, $destRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
        $g.Restore($clipState)
        $circlePath.Dispose()
    }
    finally {
        $srcImg.Dispose()
    }

    # Crisp 4px #ff5a16 border around portrait
    $portraitPen = New-Object System.Drawing.Pen($orange, 4.0)
    $g.DrawEllipse($portraitPen, $circleX, $circleY, $diam, $diam)
    $portraitPen.Dispose()

    # Caption badge below portrait: AWS Certified Cloud Practitioner
    $certText = "AWS Certified Cloud Practitioner"
    $certSz = $g.MeasureString($certText, $fontCert, 400, $sfTypo)
    $certPadX = 14.0
    $certDotSize = 8.0
    $certGap = 8.0
    $certW = $certPadX + $certDotSize + $certGap + $certSz.Width + $certPadX
    $certH = 32.0
    $certX = $cx - ($certW / 2.0)
    $certY = 478.0

    $certPath = New-RoundedRectPath -X $certX -Y $certY -Width $certW -Height $certH -Radius 16.0
    $g.FillPath($pillBrush, $certPath)
    $certPen = New-Object System.Drawing.Pen($badgeBorder, 1.0)
    $g.DrawPath($certPen, $certPath)
    $certPen.Dispose()
    $certPath.Dispose()

    $g.FillEllipse($orangeBrush, $certX + $certPadX, $certY + (($certH - $certDotSize) / 2.0), $certDotSize, $certDotSize)
    $g.DrawString($certText, $fontCert, $paperBrush, $certX + $certPadX + $certDotSize + $certGap, $certY + (($certH - $certSz.Height) / 2.0), $sfTypo)

    $bmp.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)

    # Dispose resources
    $sfTypo.Dispose()
    $fontBrand.Dispose()
    $fontUrl.Dispose()
    $fontStatus.Dispose()
    $fontName.Dispose()
    $fontAccent.Dispose()
    $fontLead.Dispose()
    $fontPill.Dispose()
    $fontCert.Dispose()
    $orangeBrush.Dispose()
    $orangeTextBrush.Dispose()
    $paperBrush.Dispose()
    $mutedBrush.Dispose()
    $bodyBrush.Dispose()
    $greenBrush.Dispose()
    $pillBrush.Dispose()
    $pillPen.Dispose()
    $g.Dispose()
    $bmp.Dispose()
}

# Generate raster favicons & app icons
$pngTargets = @(
    @{ File = "favicon-16x16.png"; Size = 16 },
    @{ File = "favicon-32x32.png"; Size = 32 },
    @{ File = "apple-touch-icon.png"; Size = 180 },
    @{ File = "icon-192.png"; Size = 192 },
    @{ File = "icon-512.png"; Size = 512 }
)

foreach ($target in $pngTargets) {
    $outPath = Join-Path $publicDir $target.File
    $bmp = New-BrandIconBitmap -Size $target.Size
    $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    Write-Output "Generated $($target.File) ($($target.Size)x$($target.Size))"
}

# Generate multi-image favicon.ico (16x16, 32x32, 48x48)
$icoPath = Join-Path $publicDir "favicon.ico"
Write-MultiSizeIco -OutputPath $icoPath -Sizes @(16, 32, 48)
Write-Output "Generated favicon.ico (16x16, 32x32, 48x48 PNG payloads)"

# Generate 1200x630 Open Graph image
$ogPath = Join-Path $publicDir "og-image.png"
$yoPath = Join-Path $publicDir "yo.jpg"
if (-not (Test-Path $yoPath)) {
    throw "No se encontro public/yo.jpg en $yoPath"
}
New-OgImage -OutputPath $ogPath -PhotoPath $yoPath
Write-Output "Generated og-image.png (1200x630)"
