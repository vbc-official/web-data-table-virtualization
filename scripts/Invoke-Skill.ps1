<#
.SYNOPSIS
PowerShell runner for standalone skill repository web-data-table-virtualization.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/web-data-table-virtualization'
)

$ErrorActionPreference = 'Stop'
$SkillId = '014'
$SkillSlug = 'web-data-table-virtualization'
$RepoUrl = 'https://github.com/vbc-official/web-data-table-virtualization.git'

$RequiredInputs = @(
    @{ Field = 'Dataset Scale & Shape'; Detail = 'Expected row count, column count, variable vs. fixed row heights, and pinned column requirements.' },
    @{ Field = 'Execution Mode'; Detail = 'Client-side in-memory sorting/filtering vs. server-side cursor/offset pagination and query API.' },
    @{ Field = 'Interactive Features'; Detail = 'Row selection, inline editing, expandable sub-rows, CSV export, or column visibility toggles.' },
    @{ Field = 'Table & Virtualizer Stack'; Detail = 'Preferred libraries (e.g., `@tanstack/react-table` + `@tanstack/react-virtual`) or framework equivalents.' }
)
$Checklist = @(
    'Memoized headless table configuration with stable `getRowId`.',
    'Virtualized row/column renderer maintaining 60fps on 10,000+ rows.',
    'URL-synced sorting, debounced filtering, and pagination/infinite loading.',
    'ARIA grid attributes (`aria-sort`, `aria-rowcount`) and empty/loading/error states.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Virtualized High-Density Data Tables, Sorting, and Filtering'
            Category = 'Frontend & Web Engineering'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
