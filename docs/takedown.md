# Immediate Takedown Procedure

Union Forge is currently deployed publicly at `https://dragoonant.github.io/union-forge/` (`dragoonant/union-forge`).

To take down the live site and make the repository private immediately:

```bash
gh api -X DELETE repos/dragoonant/union-forge/pages
gh repo edit dragoonant/union-forge --visibility private --accept-visibility-change-consequences
```

To delete the repository completely:

```bash
gh repo delete dragoonant/union-forge --yes
```
