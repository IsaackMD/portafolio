$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Drawing

$repoRoot = Split-Path -Parent $PSScriptRoot
$publicDir = Join-Path $repoRoot "public"

if (-not (Test-Path $publicDir)) {
    throw "No se encontro el directorio public: $publicDir"
}

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
    Where-Object { $_.MimeType -eq "image/jpeg" } |
    Select-Object -First 1

if (-not $jpegCodec) {
    throw "No se encontro el codec image/jpeg en System.Drawing"
}

function Save-Jpeg {
    param(
        [System.Drawing.Bitmap]$Bitmap,
        [string]$OutputPath,
        [int]$Quality
    )

    $outDir = Split-Path -Parent $OutputPath
    if (-not (Test-Path $outDir)) {
        New-Item -ItemType Directory -Path $outDir -Force | Out-Null
    }

    $encoderParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
    $encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
        [System.Drawing.Imaging.Encoder]::Quality,
        [long]$Quality
    )

    try {
        $Bitmap.Save($OutputPath, $jpegCodec, $encoderParams)
    }
    finally {
        $encoderParams.Dispose()
    }
}

function New-ResizedBitmap {
    param(
        [System.Drawing.Image]$Source,
        [int]$TargetWidth,
        [int]$TargetHeight,
        [System.Drawing.RectangleF]$SourceRect
    )

    $bmp = New-Object System.Drawing.Bitmap(
        $TargetWidth,
        $TargetHeight,
        [System.Drawing.Imaging.PixelFormat]::Format24bppRgb
    )
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    try {
        $g.Clear([System.Drawing.ColorTranslator]::FromHtml("#07090a"))
        $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality

        $destRect = New-Object System.Drawing.RectangleF(0, 0, $TargetWidth, $TargetHeight)
        $g.DrawImage($Source, $destRect, $SourceRect, [System.Drawing.GraphicsUnit]::Pixel)
    }
    finally {
        $g.Dispose()
    }

    return $bmp
}

function Export-ScaledJpeg {
    param(
        [string]$SourceRelativePath,
        [string]$OutputRelativePath,
        [int]$MaxWidth,
        [int]$Quality,
        [int]$ExactHeight = 0
    )

    $sourcePath = Join-Path $publicDir $SourceRelativePath
    $outputPath = Join-Path $publicDir $OutputRelativePath

    if (-not (Test-Path $sourcePath)) {
        Write-Warning "Fuente omitida (no existe): $SourceRelativePath"
        return
    }

    $sourceInfo = Get-Item $sourcePath
    $srcImg = [System.Drawing.Image]::FromFile($sourcePath)
    try {
        $targetW = if ($MaxWidth -gt 0 -and $srcImg.Width -gt $MaxWidth) { $MaxWidth } else { $srcImg.Width }
        $targetH = if ($ExactHeight -gt 0) {
            $ExactHeight
        } else {
            [int][Math]::Round($srcImg.Height * ($targetW / [double]$srcImg.Width))
        }

        $srcRect = New-Object System.Drawing.RectangleF(0, 0, $srcImg.Width, $srcImg.Height)
        $bmp = New-ResizedBitmap -Source $srcImg -TargetWidth $targetW -TargetHeight $targetH -SourceRect $srcRect
        try {
            Save-Jpeg -Bitmap $bmp -OutputPath $outputPath -Quality $Quality
        }
        finally {
            $bmp.Dispose()
        }

        $outInfo = Get-Item $outputPath
        $pct = [Math]::Round((1.0 - ($outInfo.Length / [double]$sourceInfo.Length)) * 100.0, 1)
        Write-Output ("{0} ({1}x{2}, {3} B) -> {4} ({5}x{6}, {7} B, -{8}%)" -f $SourceRelativePath, $srcImg.Width, $srcImg.Height, $sourceInfo.Length, $OutputRelativePath, $targetW, $targetH, $outInfo.Length, $pct)
    }
    finally {
        $srcImg.Dispose()
    }
}

function Export-PortraitSquareJpeg {
    param(
        [string]$SourceRelativePath,
        [string]$OutputRelativePath,
        [int]$Size,
        [int]$Quality
    )

    $sourcePath = Join-Path $publicDir $SourceRelativePath
    $outputPath = Join-Path $publicDir $OutputRelativePath

    if (-not (Test-Path $sourcePath)) {
        Write-Warning "Fuente omitida (no existe): $SourceRelativePath"
        return
    }

    $sourceInfo = Get-Item $sourcePath
    $srcImg = [System.Drawing.Image]::FromFile($sourcePath)
    try {
        if ($srcImg.Width -le $Size -and $srcImg.Height -le $Size) {
            Write-Output "Retrato $SourceRelativePath ya es <= ${Size}x${Size} ($($srcImg.Width)x$($srcImg.Height)); no requiere recorte."
            return
        }

        $side = [Math]::Min($srcImg.Width, $srcImg.Height)
        $srcX = [Math]::Floor(($srcImg.Width - $side) / 2.0)
        $srcY = 0
        $srcRect = New-Object System.Drawing.RectangleF($srcX, $srcY, $side, $side)

        $bmp = New-ResizedBitmap -Source $srcImg -TargetWidth $Size -TargetHeight $Size -SourceRect $srcRect
        try {
            Save-Jpeg -Bitmap $bmp -OutputPath $outputPath -Quality $Quality
        }
        finally {
            $bmp.Dispose()
        }

        $outInfo = Get-Item $outputPath
        $pct = [Math]::Round((1.0 - ($outInfo.Length / [double]$sourceInfo.Length)) * 100.0, 1)
        Write-Output ("{0} ({1}x{2}, {3} B) -> {4} ({5}x{6}, {7} B, -{8}%)" -f $SourceRelativePath, $srcImg.Width, $srcImg.Height, $sourceInfo.Length, $OutputRelativePath, $Size, $Size, $outInfo.Length, $pct)
    }
    finally {
        $srcImg.Dispose()
    }
}

# 1. Hero workspace photo (LCP)
Export-ScaledJpeg -SourceRelativePath "imgs/dev-workspace-night.png" -OutputRelativePath "imgs/dev-workspace-night-1920.jpg" -MaxWidth 1891 -Quality 82
Export-ScaledJpeg -SourceRelativePath "imgs/dev-workspace-night.png" -OutputRelativePath "imgs/dev-workspace-night-960.jpg" -MaxWidth 960 -ExactHeight 422 -Quality 80

# 2. Project screenshots (max width 1280, quality 86)
Export-ScaledJpeg -SourceRelativePath "imgs/Gestion_Proyectos_Tareas/Gestion_proyectos_tareas.png" -OutputRelativePath "imgs/Gestion_Proyectos_Tareas/Gestion_proyectos_tareas-1280.jpg" -MaxWidth 1280 -Quality 86
Export-ScaledJpeg -SourceRelativePath "imgs/SIRIT/SIRIT.png" -OutputRelativePath "imgs/SIRIT/SIRIT-1280.jpg" -MaxWidth 1280 -Quality 86
Export-ScaledJpeg -SourceRelativePath "imgs/fit-admin-pro/dashboard_fitadmin.png" -OutputRelativePath "imgs/fit-admin-pro/dashboard_fitadmin-1280.jpg" -MaxWidth 1280 -Quality 86
Export-ScaledJpeg -SourceRelativePath "imgs/fit-admin-pro/configuracion_fitadmin.png" -OutputRelativePath "imgs/fit-admin-pro/configuracion_fitadmin-1280.jpg" -MaxWidth 1280 -Quality 86

# 3. Portrait 480x480 center-top square crop (keeps public/yo.jpg untouched)
Export-PortraitSquareJpeg -SourceRelativePath "yo.jpg" -OutputRelativePath "imgs/yo-480.jpg" -Size 480 -Quality 86
