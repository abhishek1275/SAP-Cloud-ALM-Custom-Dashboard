sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast"
], (Controller, JSONModel, MessageToast) => {
    "use strict";

    return Controller.extend("com.company.cloudalmdashboard.controller.Dashboard", {
        onInit() {
             // Set empty model with structure
                this._initModel();

                // Load data with hardcoded test data first
                // Replace with real API calls later
                this._loadTestData();
        },
        // ════════════════════════════════════════════════
            // INIT MODEL - Define all data structure
            // ════════════════════════════════════════════════
            _initModel: function () {
                var oModel = new JSONModel({
                    loading: false,

                    // KPI data
                    requirements: {
                        total         : 0,
                        open          : 0,
                        inProgress    : 0,
                        done          : 0,
                        completionRate: 0,
                        list          : []
                    },
                    projects: {
                        total         : 0,
                        active        : 0,
                        completed     : 0,
                        onHold        : 0,
                        completionRate: 0,
                        list          : []
                    },
                    processes: {
                        total   : 0,
                        inScope : 0,
                        outScope: 0,
                        coverage: 0,
                        list    : []
                    },

                    // Chart data - separate from KPI
                    charts: {
                        requirements: [],
                        projects    : [],
                        processes   : []
                    },

                    // Raw data - kept for filtering
                    rawData: {
                        requirements: [],
                        projects    : [],
                        processes   : []
                    }
                });

                this.getView().setModel(oModel, "dashboard");
            },

            // ════════════════════════════════════════════════
            // LOAD TEST DATA
            // ════════════════════════════════════════════════
            _loadTestData: function () {
                var oModel = this.getView()
                    .getModel("dashboard");

                // ── Requirements Data ────────────────────────
                var aReqs = [
                    {
                        id      : "REQ-001",
                        title   : "User Authentication",
                        status  : "IN_PROGRESS",
                        priority: "HIGH",
                        assignee: "John Doe"
                    },
                    {
                        id      : "REQ-002",
                        title   : "Financial Reports",
                        status  : "OPEN",
                        priority: "HIGH",
                        assignee: "Jane Smith"
                    },
                    {
                        id      : "REQ-003",
                        title   : "Vendor Integration",
                        status  : "DONE",
                        priority: "MEDIUM",
                        assignee: "Bob Johnson"
                    },
                    {
                        id      : "REQ-004",
                        title   : "Mobile App",
                        status  : "IN_PROGRESS",
                        priority: "MEDIUM",
                        assignee: "Alice Brown"
                    },
                    {
                        id      : "REQ-005",
                        title   : "Security Audit",
                        status  : "OPEN",
                        priority: "CRITICAL",
                        assignee: "Frank Miller"
                    }
                ];

                // ── Projects Data ────────────────────────────
                var aProjs = [
                    {
                        id                  : "PROJ-001",
                        name                : "S4HANA Migration",
                        status              : "ACTIVE",
                        projectManager      : "John Doe",
                        completionPercentage: 45
                    },
                    {
                        id                  : "PROJ-002",
                        name                : "BTP Extension",
                        status              : "ACTIVE",
                        projectManager      : "Jane Smith",
                        completionPercentage: 60
                    },
                    {
                        id                  : "PROJ-003",
                        name                : "HR Transform",
                        status              : "ON_HOLD",
                        projectManager      : "Bob Johnson",
                        completionPercentage: 20
                    },
                    {
                        id                  : "PROJ-004",
                        name                : "Legacy Retire",
                        status              : "COMPLETED",
                        projectManager      : "Alice Brown",
                        completionPercentage: 100
                    }
                ];

                // ── Processes Data ───────────────────────────
                var aProcs = [
                    {
                        id             : "PROC-001",
                        name           : "Order to Cash",
                        category       : "Sales",
                        inScope        : true,
                        status         : "ACTIVE",
                        completionRate : 75
                    },
                    {
                        id             : "PROC-002",
                        name           : "Purchase to Pay",
                        category       : "Procurement",
                        inScope        : true,
                        status         : "ACTIVE",
                        completionRate : 60
                    },
                    {
                        id             : "PROC-003",
                        name           : "Record to Report",
                        category       : "Finance",
                        inScope        : true,
                        status         : "ACTIVE",
                        completionRate : 85
                    },
                    {
                        id             : "PROC-004",
                        name           : "Plan to Produce",
                        category       : "Manufacturing",
                        inScope        : false,
                        status         : "NOT_STARTED",
                        completionRate : 0
                    },
                    {
                        id             : "PROC-005",
                        name           : "Hire to Retire",
                        category       : "HR",
                        inScope        : true,
                        status         : "IN_PROGRESS",
                        completionRate : 40
                    }
                ];

                // ── Save raw data for filtering ──────────────
                oModel.setProperty("/rawData/requirements", aReqs);
                oModel.setProperty("/rawData/projects",     aProjs);
                oModel.setProperty("/rawData/processes",    aProcs);

                // ── Set KPI counts ───────────────────────────
                this._setRequirementsKPI(aReqs);
                this._setProjectsKPI(aProjs);
                this._setProcessesKPI(aProcs);

                // ── Set initial chart data ───────────────────
                // Requirements chart → count by status
                this._updateReqChart("ALL");

                // Projects chart → completion % per project
                this._updateProjChart("ALL");

                // Processes chart → completion % per process
                this._updateProcChart("ALL");
            },

            // ════════════════════════════════════════════════
            // KPI SETTERS
            // ════════════════════════════════════════════════
            _setRequirementsKPI: function (aList) {
                var oModel = this.getView()
                    .getModel("dashboard");

                var nOpen = aList.filter(function (r) {
                    return r.status === "OPEN";
                }).length;
                var nInProg = aList.filter(function (r) {
                    return r.status === "IN_PROGRESS";
                }).length;
                var nDone = aList.filter(function (r) {
                    return r.status === "DONE";
                }).length;

                oModel.setProperty("/requirements/list",
                    aList);
                oModel.setProperty("/requirements/total",
                    aList.length);
                oModel.setProperty("/requirements/open",
                    nOpen);
                oModel.setProperty("/requirements/inProgress",
                    nInProg);
                oModel.setProperty("/requirements/done",
                    nDone);
                oModel.setProperty(
                    "/requirements/completionRate",
                    aList.length > 0
                        ? Math.round((nDone / aList.length) * 100)
                        : 0
                );
            },

            _setProjectsKPI: function (aList) {
                var oModel = this.getView()
                    .getModel("dashboard");

                var nActive = aList.filter(function (p) {
                    return p.status === "ACTIVE";
                }).length;
                var nDone = aList.filter(function (p) {
                    return p.status === "COMPLETED";
                }).length;
                var nHold = aList.filter(function (p) {
                    return p.status === "ON_HOLD";
                }).length;

                oModel.setProperty("/projects/list",
                    aList);
                oModel.setProperty("/projects/total",
                    aList.length);
                oModel.setProperty("/projects/active",
                    nActive);
                oModel.setProperty("/projects/completed",
                    nDone);
                oModel.setProperty("/projects/onHold",
                    nHold);
                oModel.setProperty(
                    "/projects/completionRate",
                    aList.length > 0
                        ? Math.round((nDone / aList.length) * 100)
                        : 0
                );
            },

            _setProcessesKPI: function (aList) {
                var oModel = this.getView()
                    .getModel("dashboard");

                var nIn = aList.filter(function (p) {
                    return p.inScope === true;
                }).length;
                var nOut = aList.filter(function (p) {
                    return p.inScope === false;
                }).length;

                oModel.setProperty("/processes/list",
                    aList);
                oModel.setProperty("/processes/total",
                    aList.length);
                oModel.setProperty("/processes/inScope",
                    nIn);
                oModel.setProperty("/processes/outScope",
                    nOut);
                oModel.setProperty("/processes/coverage",
                    aList.length > 0
                        ? Math.round((nIn / aList.length) * 100)
                        : 0
                );
            },

            // ════════════════════════════════════════════════
            // CHART DATA BUILDERS
            // ════════════════════════════════════════════════

            // Requirements chart → count per status
            _updateReqChart: function (sFilter) {
                var oModel = this.getView()
                    .getModel("dashboard");
                var aRaw   = oModel.getProperty(
                    "/rawData/requirements"
                );

                // Filter data
                var aFiltered = aRaw;
                if (sFilter !== "ALL") {
                    aFiltered = aRaw.filter(function (r) {
                        return r.status === sFilter;
                    });
                }

                // Build chart data - count by status
                var oCount = {
                    "Open"       : 0,
                    "In Progress": 0,
                    "Done"       : 0
                };

                aFiltered.forEach(function (r) {
                    if (r.status === "OPEN") {
                        oCount["Open"]++;
                    } else if (r.status === "IN_PROGRESS") {
                        oCount["In Progress"]++;
                    } else if (r.status === "DONE") {
                        oCount["Done"]++;
                    }
                });

                // Convert to array for chart
                var aChartData = Object.keys(oCount)
                    .map(function (sKey) {
                        return {
                            label: sKey,
                            value: oCount[sKey]
                        };
                    });

                oModel.setProperty(
                    "/charts/requirements", aChartData
                );
            },

            // Projects chart → completion % per project
            _updateProjChart: function (sFilter) {
                var oModel = this.getView()
                    .getModel("dashboard");
                var aRaw   = oModel.getProperty(
                    "/rawData/projects"
                );

                // Filter data
                var aFiltered = aRaw;
                if (sFilter !== "ALL") {
                    aFiltered = aRaw.filter(function (p) {
                        return p.status === sFilter;
                    });
                }

                // Build chart data
                var aChartData = aFiltered.map(function (p) {
                    return {
                        label: p.name,
                        value: p.completionPercentage || 0
                    };
                });

                oModel.setProperty(
                    "/charts/projects", aChartData
                );
            },

            // Processes chart → completion % per process
            _updateProcChart: function (sFilter) {
                var oModel = this.getView()
                    .getModel("dashboard");
                var aRaw   = oModel.getProperty(
                    "/rawData/processes"
                );

                // Filter data
                var aFiltered = aRaw;
                if (sFilter === "IN_SCOPE") {
                    aFiltered = aRaw.filter(function (p) {
                        return p.inScope === true;
                    });
                } else if (sFilter === "OUT_SCOPE") {
                    aFiltered = aRaw.filter(function (p) {
                        return p.inScope === false;
                    });
                }

                // Build chart data
                var aChartData = aFiltered.map(function (p) {
                    return {
                        label: p.name,
                        value: p.completionRate || 0
                    };
                });

                oModel.setProperty(
                    "/charts/processes", aChartData
                );
            },

            // ════════════════════════════════════════════════
            // FILTER CHANGE HANDLERS
            // ════════════════════════════════════════════════

            // Requirements chart filter changed
            onReqChartFilterChange: function (oEvent) {
                var sKey = oEvent.getParameter("selectedItem")
                    .getKey();
                this._updateReqChart(sKey);
                MessageToast.show(
                    "Requirements chart filtered: " + sKey
                );
            },

            // Projects chart filter changed
            onProjChartFilterChange: function (oEvent) {
                var sKey = oEvent.getParameter("selectedItem")
                    .getKey();
                this._updateProjChart(sKey);
                MessageToast.show(
                    "Projects chart filtered: " + sKey
                );
            },

            // Processes chart filter changed
            onProcChartFilterChange: function (oEvent) {
                var sKey = oEvent.getParameter("selectedItem")
                    .getKey();
                this._updateProcChart(sKey);
                MessageToast.show(
                    "Processes chart filtered: " + sKey
                );
            },

            // ════════════════════════════════════════════════
            // REFRESH
            // ════════════════════════════════════════════════
            onRefresh: function () {
                // Reset filters
                var oReqFilter = this.byId("reqChartFilter");
                var oProjFilter = this.byId("projChartFilter");
                var oProcFilter = this.byId("procChartFilter");

                if (oReqFilter)  oReqFilter.setSelectedKey("ALL");
                if (oProjFilter) oProjFilter.setSelectedKey("ALL");
                if (oProcFilter) oProcFilter.setSelectedKey("ALL");

                // Reload data
                this._loadTestData();
                MessageToast.show("Dashboard refreshed!");
            },

            // ════════════════════════════════════════════════
            // FORMATTERS
            // ════════════════════════════════════════════════
            formatStatus: function (sStatus) {
                var oMap = {
                    "OPEN"       : "Warning",
                    "IN_PROGRESS": "Information",
                    "DONE"       : "Success",
                    "ACTIVE"     : "Success",
                    "COMPLETED"  : "Success",
                    "ON_HOLD"    : "Error",
                    "NOT_STARTED": "None"
                };
                return oMap[sStatus] || "None";
            },

            formatPriority: function (sPriority) {
                var oMap = {
                    "CRITICAL": "Error",
                    "HIGH"    : "Warning",
                    "MEDIUM"  : "None",
                    "LOW"     : "None"
                };
                return oMap[sPriority] || "None";
            },

            formatProgress: function (nValue) {
                if (nValue >= 75) return "Success";
                if (nValue >= 40) return "Warning";
                return "Error";
            }
        
    });
});