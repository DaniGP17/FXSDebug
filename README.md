# FXSDebug

The idea for this tool arose from the decision to create endpoints on the FiveM server to obtain information related to state bags.

FXSDebug is designed as a suite of debugging tools. Currently, we have the State Bags viewer, but as new endpoints are added, we will add them as new tabs.

<table>
    <tr>
        <td><img alt="image" src="https://github.com/user-attachments/assets/3dc1bf70-47ee-4eb5-9211-b97ee776f2c7" /></td>
        <td><img alt="image" src="https://github.com/user-attachments/assets/1542b69a-7d28-40c3-9368-337306da2f64" /></td>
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
