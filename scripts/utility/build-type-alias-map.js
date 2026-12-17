#!/usr/bin/env node
/**
 * ============================================================================
 * Script Name: build-type-alias-map.js
 * Location: scripts/utility/build-type-alias-map.js
 * Description: Build alias → canonical mapping from .github/issue-types.yml.
 *              Supports direct, alias, and fuzzy matches.
 * Version: v1.0.0
 * Author: LightSpeed WP Team
 * License: GPL v3 or later
 * Requirements: Node.js
 * Usage: Import to build alias-to-canonical issue type mappings.
 * ============================================================================
 */

/**
 * Build alias → canonical mapping from .github/issue-types.yml
 * @param {Array} issueTypes - Array of { name, label }
 * @returns {Object} Mapping of alias → canonical type label
 */
function buildTypeAliasMap(issueTypes) {
    const aliasMap = {};
    for (const issueType of issueTypes) {
        const canonical =
            issueType.label || `type:${issueType.name.toLowerCase()}`;
        aliasMap[canonical.toLowerCase()] = canonical; // direct match
        if (issueType.name) {
            aliasMap[issueType.name.toLowerCase()] = canonical; // e.g. 'bug' → 'type:bug'
        }
        const colonIdx = canonical.indexOf(':');
        if (colonIdx !== -1) {
            const family = canonical.slice(0, colonIdx);
            const value = canonical.slice(colonIdx + 1);
            if (value && value !== canonical) {
                aliasMap[value.toLowerCase()] = canonical; // e.g. 'bug' → 'type:bug'
            }
            aliasMap[`${family} ${value}`.toLowerCase()] = canonical; // e.g. 'type bug' → 'type:bug'
        }
    }
    return aliasMap;
}

module.exports = {
    buildTypeAliasMap,
};
