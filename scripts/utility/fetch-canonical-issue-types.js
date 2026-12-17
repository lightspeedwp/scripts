#!/usr/bin/env node
/**
 * ============================================================================
 * Script Name: fetch-canonical-issue-types.js
 * Location: scripts/utility/fetch-canonical-issue-types.js
 * Description: Fetches canonical issue types from the LightSpeedWP community health repo (.github/issue-types.yml)
 * Version: v1.0.0
 * Author: LightSpeed WP Team
 * License: GPL v3 or later
 * Requirements: Node.js, @octokit/rest, js-yaml
 * Usage: Import for canonical issue type fetching.
 * ============================================================================
 */
const jsYaml = require('js-yaml');

/**
 * Fetch canonical issue types from org community health repo (.github/issue-types.yml)
 * @param {Octokit} octokit
 * @param {string} owner
 * @param {string} repo
 * @param {string} path
 * @returns {Promise<Array>} Array of { name, color, description, label }
 */
async function fetchCanonicalIssueTypes(
    octokit,
    owner = 'lightspeedwp',
    repo = '.github',
    path = '.github/issue-types.yml'
) {
    const res = await octokit.rest.repos.getContent({ owner, repo, path });
    const yamlStr = Buffer.from(res.data.content, 'base64').toString();
    const doc = jsYaml.load(yamlStr);
    return (doc && doc.issue_types) || [];
}

module.exports = {
    fetchCanonicalIssueTypes,
};
