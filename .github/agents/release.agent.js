/**
 * ============================================================================
 * Agent: release.agent.js
 * Location: .github/agents/release.agent.js
 * Description:
 *   - Entry point for issue/PR status and priority enforcement.
 *   - Note: release automation is not implemented yet; this file currently
 *     mirrors the status-one-hot agent (see status-one-hot.agent.js).
 *   - Enforces exactly one status label per issue/PR and applies default priority/status labels.
 *   - Main functions: run(), enforceOneHotStatus(), applyDefaultStatus(), applyDefaultPriority().
 *   - Uses shared utilities: status-enforcer.
 *   - Shared test helpers: mockOctokit, mockContext, expectDryRun, etc.
 *   - Coverage: Enforces one-hot status, applies defaults, handles dry-run and error scenarios.
 * Standards:
 *   - Follows [LightSpeed Coding Standards](https://github.com/lightspeedwp/.github/blob/master/.github/instructions/coding-standards.instructions.md)
 *   - See org instructions: [Custom Instructions](https://github.com/lightspeedwp/.github/blob/master/.github/custom-instructions.md)
 * Contribution:
 *   - Update docblock when logic or helpers expand
 *   - Add new helpers to tests/utility/test-helpers.js as needed
 * Script Name: release.agent.js
 * Version: v1.0.0
 * Author: LightSpeed WP Team
 * License: GPL v3 or later
 * Requirements: Node.js, @actions/core, @actions/github
 * Usage: node .github/agents/release.agent.js
 * Environment Variables: GITHUB_TOKEN (required); DRY_RUN (optional, set to true for a dry run)
 * ============================================================================
 */

const {
    enforceOneHotStatus,
    applyDefaultStatus,
    applyDefaultPriority,
} = require('../../scripts/utility/status-enforcer');
const actionsCore = require('@actions/core');
const actionsGithub = require('@actions/github');

/**
 * Main orchestrator for Status One-Hot Enforcer Agent.
 * Ensures only one status label is present and applies defaults as needed.
 * @param {Object} context - GitHub Actions context object.
 * @returns {Promise<void>}
 */
const config = { dryRun: process.env.DRY_RUN === 'true' };

async function run(context = actionsGithub.context) {
    try {
        const token =
            process.env.GITHUB_TOKEN || actionsCore.getInput('github-token');
        if (!token) {
            throw new Error('GITHUB_TOKEN is required');
        }
        const octokit = actionsGithub.getOctokit(token);

        const owner = context.repo.owner;
        const repo = context.repo.repo;

        const item = context.payload.issue || context.payload.pull_request;
        if (!item) {
            actionsCore.info('No issue or PR in context; exiting.');
            return;
        }
        const issueOrPrNumber = item.number;
        const currentLabels = (item.labels || []).map((l) => l.name || l);
        const isPR = !!context.payload.pull_request;

        if (config.dryRun) {
            actionsCore.info(
                `[DRY RUN] Would enforce one-hot status for #${issueOrPrNumber}`
            );
            return;
        }

        // Enforce one-hot status, apply default status/priority as needed
        await enforceOneHotStatus(
            octokit,
            owner,
            repo,
            issueOrPrNumber,
            currentLabels,
            isPR
        );
        await applyDefaultStatus(octokit, owner, repo, issueOrPrNumber, isPR);
        if (!isPR) {
            await applyDefaultPriority(
                octokit,
                owner,
                repo,
                issueOrPrNumber,
                currentLabels
            );
        }

        actionsCore.info('Status/priority enforcement completed.');
    } catch (e) {
        actionsCore.setFailed(e.message);
    }
}

if (require.main === module) {
    run();
}

module.exports = { run };
