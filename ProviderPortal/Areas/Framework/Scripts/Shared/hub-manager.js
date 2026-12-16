let HubManager = function () {

    const hubManager = $.connection.hubmanager;

    let iReceiverNo = 0,
        iCurrentLoggedUser = 0,
        iTotalUnreadCount = 0,
        iTotalUnreadNotificationCount = 0,
        iCurrentLoggedUserNo = 0,
        iForUwCount = 0;

    let sReceiverName = "",
        sReceiverProfileUrl = "",
        sCurrentLoggedUserName = '',
        sCurrentLoggedUserNickName = '',
        sCurrentLoggedProfileUrl = '/Assets/Images/default_profile.png';

    let arrNotificationUserAccess = [],
        arrOnlineUsers  = [];

    const HubClient = {
        init() {
            let tryingToReconnect = false;

            hubManager.client.onSubscribed = (id, userno, ConnectedUsers) => {
                arrOnlineUsers = ConnectedUsers;
            };

            hubManager.client.onNewUserSubscribed = (id, userno, ConnectedUsers) => {
                arrOnlineUsers = ConnectedUsers;
            };

            hubManager.client.onUserDisconnected = (id, userno, ConnectedUsers) => {
                arrOnlineUsers = ConnectedUsers;
            };

            hubManager.client.notify = (title, description, category, userno, providercode) => {
                blockUi($('#general-notifications').find('div.kt-scroll'), 'Refreshing notifications...');

                $('#general-notifications').find(`div.collapse#collapse-for-underwriting`).collapse('hide');

                let init = async function () {

                    if (parseInt(userno) == parseInt(global_state.userno) && parseInt(providercode) == parseInt(global_state.providercode)) {

                        let notifList = await Notifications.getNotificationList();

                        if (notifList) {

                            switch (category) {
                                case 'REQUEST LOA':
                                    $('#general-notifications').find('span.kt-header__topbar-icon').addClass('custom__new_notification');
                                    Notifications.ShowNotificationToastr(description, 'REQUESTLOA', title);
                                    if ($('#tabRequestLoa').hasClass('show')) {
                                        $('#dtRequestLoa').KTDatatable().reload();
                                    }
                                    break;
                                case 'REQUEST LOA STATUS':
                                    $('#general-notifications').find('span.kt-header__topbar-icon').addClass('custom__new_notification');
                                    Notifications.ShowNotificationToastr(description, 'REQUESTLOASTATUS', title);
                                    if ($('#tabRequestLoa').hasClass('show')) {
                                        $('#dtRequestLoa').KTDatatable().reload();
                                    }
                                    break;
                                case 'REQUEST LOA DISCUSSION':
                                    $('#general-notifications').find('span.kt-header__topbar-icon').addClass('custom__new_notification');
                                    Notifications.ShowNotificationToastr(description, 'REQUESTLOADISCUSSION', title);
                                    if ($('#tabRequestLoa').hasClass('show')) {
                                        $('#dtRequestLoa').KTDatatable().reload();
                                    }
                                    break;
                                default:
                                    break;
                            }

                        }
                    }

                    unBlockUi($('#general-notifications').find('div.kt-scroll'));

                }();

            };

            hubManager.client.resetNotificationCenter = function () {
                //Notifications.RefreshNotificationsCategoryCount();

                let init = async function () {

                    let notifList = await Notifications.getNotificationList();

                    if (notifList) {
                        $('#general-notifications').find('div.kt-scroll div.collapse').empty().removeClass('show');

                        unBlockUi($('#general-notifications').find('div.kt-scroll'));
                    }

                }();


            };

            hubManager.client.notifyUpdateData = function (type, providercode, claimcode, loarequestcode, statusname) {
                //TYPES =====
                // NEW REQUEST LOA
                // UPDATE REQUEST LOA STATUS
                let _msg = "", _title = "";

                switch (type) {
                    case "NEW REQUEST LOA":
                        _title = "Request LOA Status - " + loarequestcode;
                        _msg = `Changes LOA Status to ${statusname}, Refresh Request LOA Ledger to see the updated data.`;
                        break;
                    case "UPDATE REQUEST LOA STATUS":
                        _title = "Request LOA Status - " + loarequestcode;
                        _msg = `Changes LOA Status to ${statusname}, Refresh Request LOA Ledger to see the updated data.`;
                        break;
                    default:
                        _title = "Update Available - " + loarequestcode;
                        _msg = "Refresh Request LOA Ledger to see the updated data.";
                        break;
                }

                $('#general-notifications').find('span.kt-header__topbar-icon').addClass('custom__new_notification');

                toastrNotifyUpdate({
                    title: _title,
                    message: _msg,
                    clickCallback: function () {

                        if ($("#tabRequestLoa").hasClass("show") == false) {
                            $('#headerTabButtons').find('a[data-target="#tabRequestLoa"]').tab('show');
                        }
                        else {
                            $("#dtRequestLoa").KTDatatable().reload();
                        }

                        //if (type == "REQUEST LOA - DISCUSSION") {
                        //    if ($("#loaRequestProfileModal").data('bs.modal')._isShown) {
                        //        RequestLoaLedger.prop
                        //    }

                        //}


                        $('#general-notifications').find('span.kt-header__topbar-icon').removeClass('custom__new_notification');

                    }
                })


            }

            $.connection.hub.start().done(function () {
                //Notifications.GetNotificationsCategoryCount(hubManager);
            }).fail(function () {
                console.log("[" + (new Date()).toString() + "] SignalR could not connect.");

                setTimeout(() => {
                    $.connection.hub.start();
                }, 5000);
            });

            $.connection.hub.disconnected(() => {
                if ($.connection.hub.lastError) {
                    console.log("[" + (new Date()).toString() + "] SignalR StateChange. Reason: " + $.connection.hub.lastError.message);
                }

                //if (!tryingToReconnect) {
                //    setTimeout(() => {
                //        $.connection.hub.start();
                //    }, 5000);
                //}
                setTimeout(() => {
                    $.connection.hub.start();
                }, 5000);
            });

            $.connection.hub.connectionSlow(() => {
                // Function to notify user.
                console.log("[" + (new Date()).toString() + "] SignalR Connection Slow");
            });

            $.connection.hub.reconnecting(() => {
                tryingToReconnect = true;
                console.log("[" + (new Date()).toString() + "] SignalR Connection Reconnecting");
            });

            $.connection.hub.reconnected(() => {
                tryingToReconnect = false;
                console.log("[" + (new Date()).toString() + "] SignalR Connection Reconnected");

                Notifications.RefreshNotificationsCategoryCount();
            });

            $.connection.hub.stateChanged = () => {
                console.log("[" + (new Date()).toString() + "] SignalR StateChange");
            };

            $.connection.hub.logging = true;

            Offline.options = {
                // Should we check the connection status immediately on page load.
                checkOnLoad: true,
                // Should we monitor AJAX requests to help decide if we have a connection.
                interceptRequests: true,
                // Should we automatically retest periodically when the connection is down (set to false to disable).
                reconnect: {
                    // How many seconds should we wait before rechecking.
                    initialDelay: 3
                },
                // Should we store and attempt to remake requests which fail while the connection is down.
                requests: true
            };

            //Offline.js raises the 'up' event when it is able to reach
            //the server indicating that connection is up.
            Offline.on('up', function () {
                Notifications.RefreshNotificationsCategoryCount();
                $('#offlineBackdrop').hide();
            });

            //Offline.js raises the 'down' event when it is not able to reach
            //the server indicating that connection is down.
            Offline.on('down', function () {
                $('#offlineBackdrop').show();
            });
        }
    }

    const Notifications = {
        container: $("#headerTabButtons").find("#general-notifications"),
        collapseEvents: function () {
            let _this = Notifications;
            let container = _this.container;

            container.find(".notification-item").on('click', function () {
                let id = $(this).attr("id");

                container.find(".notification-item-per-category").empty();

                let init = async function () {
                    let allNotif = await _this.getAllNotificationList(id.replace(/-/g, ' '));

                    if (allNotif.length > 0) {

                        //allNotif = allNotif.sort(function (a, b) {
                        //    return new Date(b.dateposted) - new Date(a.dateposted);
                        //});

                        let itemNotif = "";
                        for (let a in allNotif) {

                            switch (allNotif[a]["description"]) {
                                case "CHANGES LOA STATUS":
                                    itemNotif += `
                                        <a data-source="${allNotif[a].description}" data-loacode="${allNotif[a].loacode}"  style="cursor:pointer" class="kt-notification__item pseudo-after-no-content notification-item-category">
                                            <div class="kt-notification__item-icon"><i class="la la-files-o kt-font-brand"></i></div>
                                            <div class="kt-notification__item-details">
                                                <div class="kt-notification__item-title">${allNotif[a].notificatincode} - ${allNotif[a].description}</div>
                                                <div class="kt-notification__item-time"><time class="timeago" datetime="${moment(allNotif[a].dateencoded).toISOString()}"></time></div>
                                            </div>
                                        </a>
                                    `;
                                    break;
                                case "POSTED NEW DISCUSSION":
                                    itemNotif += `
                                        <a data-source="${allNotif[a].description}" data-loacode="${allNotif[a].loacode}"  style="cursor:pointer" class="kt-notification__item pseudo-after-no-content notification-item-category">
                                            <div class="kt-notification__item-icon"><i class="la la-files-o kt-font-brand"></i></div>
                                            <div class="kt-notification__item-details">
                                                <div class="kt-notification__item-title">${allNotif[a].notificatincode} - ${allNotif[a].description}</div>
                                                <div class="kt-notification__item-time"><time class="timeago" datetime="${moment(allNotif[a].dateencoded).toISOString()}"></time></div>
                                            </div>
                                        </a>
                                    `;
                                    break;
                                default:
                            }



                        }
                        container.find(`#${id.replace(/-/g, '')}`).append(itemNotif);

                        container.find(".notification-item-category").on('click', function () {
                            $("#headerTabButtons").find("a[data-target='#tabRequestLoa']").trigger("click");
                        });
                    }


                }();

            });


        },
        dropdownEvents: function () {
            let _this = Notifications;
            let container = _this.container;

            container.on('show.bs.dropdown', function (event) {
                container.find('span.kt-header__topbar-icon').removeClass('custom__new_notification');

                let init = async function () {
                    await _this.setNotificationList();
                }();

            });

            container.on('hide.bs.dropdown', function (event) {
                $("#notifContainer").empty();
            });
        },
        getNotificationList: async function () {

            return new Promise(async (resolve, reject) => {
                await $.getJSON(
                    urlSetter.replace('Action', 'category-count').replace('Controller', 'notifications').replace('Area', 'framework'),
                    function (res) {
                        if (res.hasOwnProperty('data')) {
                            resolve(res);
                        } else {
                            ApiErrorException(res);
                            reject(res);
                        }
                    }
                );
            });
        },
        setNotificationList: function () {
            let _this = Notifications;

            let init = async function () {
                blockUi($("#notifContainer"), "Loading...");
                let notifList = await _this.getNotificationList();
                let allNotifList = await _this.getAllNotificationList();

                if (notifList) {
                    hubManager.server.subscribe(notifList.currentsubscriptionno, notifList.currentuserfullname, notifList.currentuserprofileurl);
                    let notif = "";
                    for (let a in allNotifList) {
                        let item = allNotifList[a];

                        switch (item["notificationtype"]) {
                            case "REQUEST LOA STATUS":
                                notif += `
                                    <a class="kt-notification__item pseudo-after-no-content notification-item-category" style="cursor:pointer" data-loacode="${item["loacode"]}" id="${item["notificationtype"].replace(/ /g, '-')}">
                                        <div class="kt-notification__item-icon"><i class="la la-files-o kt-font-brand"></i></div>
                                        <div class="kt-notification__item-details">
                                            <div class="kt-notification__item-title">${item["notificationtype"]} - ${item["loacode"]} ${item["notification"]}</div>
                                            <small>${convertTimeMMDDYYYYhhmmAA(item["datenotified"])}</small>
                                        </div>
                                    </a>
                                    `;
                                break;
                            case "REQUEST LOA DISCUSSION":
                                notif += `
                                    <a class="kt-notification__item pseudo-after-no-content notification-item-category"  style="cursor:pointer" data-loacode="${item["loacode"]}" id="${item["notificationtype"].replace(/ /g, '-')}">
                                        <div class="kt-notification__item-icon"><i class="la la-files-o kt-font-brand"></i></div>
                                        <div class="kt-notification__item-details">
                                            <div class="kt-notification__item-title">${item["notificationtype"]} - ${item["loacode"]} ${item["notification"]}</div>
                                            <small>${convertTimeMMDDYYYYhhmmAA(item["datenotified"])}</small>
                                        </div>
                                    </a>`;
                                break;
                            default:
                        }

                    }

                    $("#notifContainer").append(notif);
                }

                unBlockUi($("#notifContainer"));
                _this.collapseEvents();
                _this.notifDetailsEvent();

            }();

        },
        notifDetailsEvent:function() {
            let _this = Notifications;
            let container = _this.container;

            container.find("a.notification-item-category").on("click", function (e) {
                let loacode = e.currentTarget.dataset.loacode;

                $('#loaRequestProfileModal').modal('show', {
                    modalProps: {
                        loaRequestData: {
                            loacode: loacode,
                        }
,
                    }
                });
            })


        },
        getAllNotificationList: async function (_notificationType) {
            return new Promise(async (resolve, reject) => {
                await $.getJSON(
                    urlSetter.replace('Action', 'list').replace('Controller', 'notifications').replace('Area', 'framework'),
                    {
                        notificationtype: _notificationType
                    },
                    function (res) {
                        if (res.hasOwnProperty('data')) {
                            resolve(res.data);
                        } else {
                            ApiErrorException(res);
                            reject(res);
                        }
                    }
                );
            });
        },
        ShowNotificationToastr(sMsg = "", sElCollapseId = "", sTitle = '') {
            toastr.options = {
                escapeHtml: false,
                closeButton: true,
                debug: false,
                newestOnTop: false,
                progressBar: false,
                positionClass: "toast-bottom-right",
                preventDuplicates: false,
                showDuration: "15000",
                hideDuration: "15000",
                timeOut: "10000",
                extendedTimeOut: "5000",
                showEasing: "swing",
                hideEasing: "linear",
                showMethod: "fadeIn",
                hideMethod: "fadeOut",
                onclick: (event) => {
                    switch (sElCollapseId) {
                        case 'REQUEST LOA':
                        case 'REQUEST LOA STATUS':
                        case 'REQUEST LOA DISCUSSION':
                            if ($('#general-notifications').find('div.dropdown-menu').hasClass('show')) {
                                $('#general-notifications').find('span.kt-header__topbar-icon').removeClass('custom__new_notification');
                            }
                            else {
                                event.stopPropagation();
                                $('.modal').modal('hide');
                                $('#general-notifications').find('[data-toggle="dropdown"]').click();
                                $('#general-notifications').find(`a[href="#${sElCollapseId}"]`).trigger('click');
                            }
                            break;
                        default:
                            if ($('#general-notifications').find('div.dropdown-menu').hasClass('show')) {
                                $('#general-notifications').find('span.kt-header__topbar-icon').removeClass('custom__new_notification');
                            } else {
                                event.stopPropagation();
                                $('#general-notifications').find('[data-toggle="dropdown"]').click();
                            }
                            break;
                    }
                }
            };
            toastr.info(`<b>${sTitle}</b><br /><br />${sMsg}`);
        },
        init: function () {
            Notifications.dropdownEvents();
        }
    };

    return {
        init() {
            HubClient.init();
            Notifications.init();
        }
    };
}();

$(document).ready(function () {
    HubManager.init();
});