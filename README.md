# FXSDebug

The idea for this tool arose from the decision to create endpoints on the FiveM server to obtain information related to state bags.

FXSDebug is designed as a suite of debugging tools. Currently, we have the State Bags viewer, but as new endpoints are added, we will add them as new tabs.

<table>
    <tr>
        <td><img width="1307" height="810" alt="image" src="https://github.com/user-attachments/assets/e105b027-8207-47a0-9eab-f91dd352f7bd" /></td>
        <td><img width="1302" height="809" alt="image" src="https://github.com/user-attachments/assets/7d0595e8-d4c2-4903-996a-d543e51bb280" /></td>
    </tr>
</table>


## State Bags

The State Bags viewer connects to a running server via HTTP and polls `/statebags.json` every second.

### What it shows

| Section | Description |
|---|---|
| **Stat cards** | Quick summary: total bags, active, expired, routing targets, pre-created bags, and the erasure queue size. |
| **Bags table** | Every tracked bag with its ID, active/expired status, and number of stored keys. Click any row to open the detail panel. |
| **Bag detail panel** | Full data for the selected bag: stored data (JSON tree), queued data, routing targets, owning peer, and replication status. |
| **Routing Targets** | List of registered routing targets and how many bags each one owns. |
| **Pre-create Prefixes** | Prefixes configured for bag pre-creation, with their `useParentTargets` flag. |
| **Rate Limiting** | Per-client rate limit info: current update rate, burst count, dropped updates, and which bag was last dropped. |

---

> **Disclaimer:** FXSDebug is a community tool and is not affiliated with, endorsed by, or associated with Cfx.re, Rockstar Games, Take-Two Interactive, or any related brands.
