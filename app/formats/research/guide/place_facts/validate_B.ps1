$ErrorActionPreference = 'Stop'
$root = Join-Path $PSScriptRoot '../../../..'
$batch = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'batch_B.json') -Raw -Encoding utf8 | ConvertFrom-Json
$output = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'out/B.json') -Raw -Encoding utf8
if (-not ($output.Trim().StartsWith('[') -and $output.Trim().EndsWith(']'))) {
    throw 'B.json: expected a JSON array'
}
$parsed = $output | ConvertFrom-Json
$facts = @($parsed)

$johnText = Get-Content -LiteralPath (Join-Path $root 'data/john-v1.js') -Raw -Encoding utf8
$john = $johnText -replace '^window\.BSA_TEXT\s*=\s*', '' -replace ';\s*$', '' | ConvertFrom-Json
[xml]$bible = Get-Content -LiteralPath (Join-Path $root 'genealogy/src/rus-synodal.zefania.xml') -Raw -Encoding utf8
$books = @{
    1 = 'Быт'; 2 = 'Исх'; 3 = 'Лев'; 4 = 'Чис'; 5 = 'Втор'; 6 = 'Нав'; 7 = 'Суд'; 8 = 'Руфь'
    9 = '1 Цар'; 10 = '2 Цар'; 11 = '3 Цар'; 12 = '4 Цар'; 13 = '1 Пар'; 14 = '2 Пар'
    15 = 'Ездр'; 16 = 'Неем'; 19 = 'Пс'; 23 = 'Ис'; 24 = 'Иер'; 26 = 'Иез'; 27 = 'Дан'
    33 = 'Мих'; 38 = 'Зах'; 39 = 'Мал'; 40 = 'Мф'; 41 = 'Мк'; 42 = 'Лк'; 43 = 'Ин'; 44 = 'Деян'
}
$categories = @('power', 'faith', 'life', 'nature')
$baseFields = @('factId', 'about', 'cat', 'src', 'title', 'short')
$counts = @{}
$ids = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::Ordinal)
$errors = [System.Collections.Generic.List[string]]::new()
$scriptureCount = 0
$historyCount = 0

foreach ($place in $batch) {
    $counts[$place.id] = 0
}

foreach ($fact in $facts) {
    $label = [string]$fact.factId
    if ($fact.about -isnot [string] -or $fact.about -cnotin $batch.id) {
        $errors.Add("${label}: about does not identify a place in B")
    } else {
        $counts[$fact.about]++
        $placeKey = $fact.about.Substring('place:'.Length)
        if ($fact.factId -isnot [string] -or -not $label.StartsWith("$placeKey-", [System.StringComparison]::Ordinal)) {
            $errors.Add("${label}: factId must start with the place key and a hyphen")
        }
    }
    if ($label -cnotmatch '^[a-z0-9]+(?:-[a-z0-9]+)+$' -or -not $ids.Add($label)) {
        $errors.Add("${label}: invalid or duplicate factId")
    }
    if ($fact.cat -isnot [string] -or $fact.cat -cnotin $categories) {
        $errors.Add("${label}: invalid category")
    }
    if ($fact.title -isnot [string] -or [string]::IsNullOrWhiteSpace($fact.title) -or $fact.title.Length -gt 40) {
        $errors.Add("${label}: title must have 1 to 40 characters")
    }
    if ($fact.short -isnot [string] -or [string]::IsNullOrWhiteSpace($fact.short) -or $fact.short.Length -gt 220) {
        $errors.Add("${label}: short must have 1 to 220 characters")
    }

    switch -CaseSensitive ($fact.src) {
        'scripture' {
            $scriptureCount++
            $expectedFields = $baseFields + @('ref', 'verse', 'quote')
            $reference = $fact.verse
            if ($null -eq $reference -or @($reference.PSObject.Properties.Name).Count -ne 3 -or
                $reference.book -isnot [int] -or $reference.c -isnot [int] -or $reference.v -isnot [int] -or
                -not $books.ContainsKey($reference.book) -or $reference.c -lt 1 -or $reference.v -lt 1) {
                $errors.Add("${label}: invalid verse coordinates")
                break
            }

            $book, $chapter, $number = $reference.book, $reference.c, $reference.v
            $expectedRef = '{0} {1}:{2}' -f $books[$book], $chapter, $number
            if ($fact.ref -isnot [string] -or $fact.ref -cne $expectedRef) {
                $errors.Add("${label}: expected ref '$expectedRef'")
            }

            $verseText = $null
            if ($book -eq 43) {
                $johnChapter = $john.chapters[$chapter - 1]
                if ($null -ne $johnChapter -and $johnChapter.n -eq $chapter) {
                    $johnVerse = $johnChapter.verses[$number - 1]
                    if ($null -ne $johnVerse -and $johnVerse.n -eq $number) {
                        $verseText = $johnVerse.t
                    }
                }
            } else {
                $node = $bible.SelectSingleNode("/XMLBIBLE/BIBLEBOOK[@bnumber='$book']/CHAPTER[@cnumber='$chapter']/VERS[@vnumber='$number']")
                if ($null -ne $node) {
                    $verseText = $node.InnerText
                }
            }
            if ($null -eq $verseText) {
                $errors.Add("${label}: verse $expectedRef not found")
            } elseif ($fact.quote -isnot [string] -or -not $verseText.Contains($fact.quote)) {
                $errors.Add("${label}: quote is not an exact substring of $expectedRef")
            }
            $wordCount = [regex]::Matches([string]$fact.quote, '[\p{L}\p{N}]+(?:[-\u2010\u2011\u2013][\p{L}\p{N}]+)*').Count
            if ($wordCount -lt 3 -or $wordCount -gt 15) {
                $errors.Add("${label}: quote has $wordCount words (expected 3 to 15)")
            }
        }
        'history' {
            $historyCount++
            $expectedFields = $baseFields + 'source'
            if ($fact.source -isnot [string] -or [string]::IsNullOrWhiteSpace($fact.source)) {
                $errors.Add("${label}: missing historical source")
            }
        }
        default {
            $expectedFields = $baseFields
            $errors.Add("${label}: invalid source type")
        }
    }

    $fields = @($fact.PSObject.Properties.Name)
    if ($fields.Count -ne $expectedFields.Count -or @($expectedFields | Where-Object { $_ -cnotin $fields }).Count -gt 0) {
        $errors.Add("${label}: fields do not match the required schema")
    }
}

foreach ($place in $batch) {
    $minimum, $maximum = switch ($place.id) {
        'place:galilee-sea' { 6; 10 }
        'place:sheep-gate' { 2; 3 }
        default { 2; 6 }
    }
    $count = $counts[$place.id]
    if ($count -lt $minimum -or $count -gt $maximum) {
        $errors.Add("$($place.id): $count facts (expected $minimum to $maximum)")
    }
}

if ($errors.Count) {
    throw ($errors -join [System.Environment]::NewLine)
}

Write-Output "OK: $($facts.Count) facts, $($batch.Count) places, $scriptureCount scripture quotes, $historyCount historical sources."
foreach ($place in $batch) {
    Write-Output "$($place.id) $($counts[$place.id])"
}
