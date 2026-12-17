#!/usr/bin/env bats
# ============================================================================
# Test Name: test-update-changelog-links.bats
# Description: Bats tests for validate-changelog-links.sh maintenance script.
# Requirements:
#    - bats-core
#    - test-helper.bash
# Usage:
#    - bats test-update-changelog-links.bats
# Test Scope: changelog link validation.
# ============================================================================

# Load test helpers
load ../test-helper.bash

# ----- Section: Setup function -----
# ============================================================================
# Function Name: setup
# Function Type: Setup
# Function Scope: Resolves the absolute path of validate-changelog-links.sh.
# ============================================================================
setup() {
    # Get the root directory of the repository
    local REPO_ROOT
    REPO_ROOT="$(cd "$(dirname "$BATS_TEST_FILENAME")/../.." && pwd)"
    # Path to the script being tested
    SCRIPT="$REPO_ROOT/scripts/maintenance/validate-changelog-links.sh"

    # Ensure script exists and is executable
    [ -f "$SCRIPT" ]
    [ -x "$SCRIPT" ]
}

# ============================================================================
# Test Name: validate-changelog-links.sh passes when every Unreleased entry has a link
# Test Type: Functional
# Test Scope: Verifies linked entries under [Unreleased] validate successfully.
# ============================================================================
@test "validate-changelog-links.sh passes when every Unreleased entry has a link" {
    cd "$BATS_TEST_TMPDIR"
    cat > CHANGELOG.md <<'EOF'
## [Unreleased]

### Changed

- entry with a commit link [`abc1234`](https://github.com/lightspeedwp/scripts/commit/abc1234)
- entry with a PR link (#123)

## [v0.1.0]

- old release entry without a link is not checked
EOF
    run bash "$SCRIPT"
    [ "$status" -eq 0 ]
    [[ $output =~ Changelog\ validation\ passed ]]
}

# ============================================================================
# Test Name: validate-changelog-links.sh reports missing links
# Test Type: Functional
# Test Scope: Verifies that the validate-changelog-links.sh script reports missing links.
# ============================================================================
@test "validate-changelog-links.sh reports missing links" {
    cd "$BATS_TEST_TMPDIR"
    cat > CHANGELOG.md <<'EOF'
## [Unreleased]

- entry without any link
EOF
    run bash "$SCRIPT"
    [ "$status" -eq 1 ]
    [[ $output =~ Missing\ PR/Issue/Commit\ link ]]
}

# ============================================================================
# Test Name: validate-changelog-links.sh checks every Unreleased entry
# Test Type: Regression
# Test Scope: A linked entry must not mask an earlier unlinked entry.
# ============================================================================
@test "validate-changelog-links.sh checks every Unreleased entry" {
    cd "$BATS_TEST_TMPDIR"
    cat > CHANGELOG.md <<'EOF'
## [Unreleased]

- first entry without a link
- second entry with a link (#123)
EOF
    run bash "$SCRIPT"
    [ "$status" -eq 1 ]
    [[ $output =~ Missing\ PR/Issue/Commit\ link ]]
    [[ $output =~ first\ entry ]]
}
