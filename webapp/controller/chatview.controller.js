sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/format/DateFormat",
    'sap/m/library',
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/ui/core/Fragment"
], function (Controller, DateFormat, mobileLibrary, MessageBox, MessageToast, Fragment) {
    "use strict";
    var URLHelper = mobileLibrary.URLHelper;
    return Controller.extend("chatuimodule.controller.chatview", {

        onInit: function () {
            // this.welcomePopup()
            let appId = this.getOwnerComponent().getManifestEntry("/sap.app/id");
            let appPath = appId.replaceAll(".", "/");
            this.appModulePath = jQuery.sap.getModulePath(appPath);
            this.isListOfQns = false;
            this.prepareViewModel();
            var recognition = new window.webkitSpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = 'en-IN';
            this.recognition = recognition;
            this.recordingStarted = false;


        },
        onStartRecording: function (oEvent) {
            var final_transcript = '';
            var that = this;
            if (!this.recordingStarted) {
                oEvent.getSource().setBackgroundColor('Accent2');
                oEvent.getSource().addStyleClass('ftrMicButton');
                this.recordingStarted = true;
                this.recognition.start();
                MessageToast.show("Speak Now");
                this.recognition.onerror = function (event) {
                    console.log("error");
                }
                this.recognition.onend = function (event) {
                    // that.onPostMessage("", that.getView().byId("newMessageInput").getValue());
                    that.getView().byId("newMessageInput").setValue("");
                    that.getView().byId("microPhoneId").setBackgroundColor('Accent8');
                    that.getView().byId("microPhoneId").removeStyleClass('ftrMicButton');
                    that.recordingStarted = false;
                    that.recognition.stop();
                    MessageToast.show("Recording stoped");
                }
                this.recognition.onresult = function (event) {
                    var interim_transcript = "";
                    for (var i = event.resultIndex; i < event.results.length; ++i) {
                        if (event.results[i].isFinal) {
                            final_transcript += event.results[i][0].transcript;
                            that.onPostMessage("", that.getView().byId("newMessageInput").getValue());
                            that.getView().byId("newMessageInput").setValue("");
                            setTimeout(function () {
                                that.getView().byId("microPhoneId").setBackgroundColor('Accent8');
                                that.getView().byId("microPhoneId").removeStyleClass('ftrMicButton');
                                that.recordingStarted = false;
                                that.recognition.stop();
                                MessageToast.show("Recording stoped");
                            }, 3000);
                        } else {
                            interim_transcript = interim_transcript + event.results[i][0].transcript;
                            console.log(event.results[i][0].transcript);
                        }
                    }
                    if (interim_transcript) {
                        that.getView().byId("newMessageInput").setValue(final_transcript + "" + interim_transcript);

                    }
                }
            }
            else {
                that.getView().byId("microPhoneId").setBackgroundColor('Accent8');
                that.getView().byId("microPhoneId").removeStyleClass('ftrMicButton');
                that.recordingStarted = false;
                that.recognition.stop();
                MessageToast.show("Recording stoped");
            }
        },
        onAfterRendering: function () {
            var that = this;
            this.getView().byId("feedList").attachUpdateFinished(function () {
                // if (that.isListOfQns) {
                //     that.isListOfQns = false;
                that.addEventListenFn();
                // }
            })
            this.getView().byId("insightBtn").addStyleClass('myInsightBtn');


            this.getView().byId("newMessageInput").attachBrowserEvent("keyup", function (oEvent) {
                if (oEvent.keyCode === 13) {
                    this.onPostMessage("", oEvent.target.value);
                    this.getView().byId("newMessageInput").setValue("");

                }

            }.bind(this));
            var oInput = this.getView().byId('newMessageInput');
            if (oInput) {
                setTimeout(function () {
                    oInput.focus();
                }, 0)
            }
            // this.getView().byId('dummyBtnTovideo').firePress()
        },
        ondummyBtnTovideo: function () {
            document.getElementById('myVidclp').play();
        },
        addEventListenFn: function () {
            let self = this;
            var myFeedList = document.querySelectorAll(".myFeedUlist");
            myFeedList.forEach((li) => {
                li.addEventListener("click", (e) => {
                    if (e.target && e.target.matches("li")) {
                        let selectedText = e.target.innerText;
                        // self.getView().byId("newMessageInput").setValue(e.target.innerText);
                        self.onPostMessage("", selectedText)
                    }
                });
            });
        },
        prepareViewModel: function () {
            let mainModelData = {
                EntryCollection: [],
                logopic: this.appModulePath + "/image/Alisha.png",
                userImg: this.appModulePath + "/image/person.png",
                vidClips: this.appModulePath + "/video/VendorInsightsAI.mp4",
            }
            let oModel = new sap.ui.model.json.JSONModel();
            oModel.setData(mainModelData);
            this.getView().setModel(oModel);
            // this.ondummyBtnTovideo();
            // let data = { Output: "Here are the List", type: "list", data: ["There is a technical error, please try again...", "There is a technical error, please try again...", "There is a technical error, please try again..."] }
            // this.getReplayMessage(data);
        },
        onPostMessage: function (oEvent, selectedText) {
            var that = this;
            // oEvent.getParameter("value")
            var sValue = selectedText ? selectedText : this.getView().byId("newMessageInput").getValue();
            if (sValue.trim()) {
                let listArray = this.getView().getModel().getProperty("/EntryCollection");
                let oFormat = DateFormat.getDateTimeInstance({ style: "medium" });
                let oDate = new Date();
                let sDate = oFormat.format(oDate);
                let tdata = {
                    Author: "User",
                    AuthorPicUrl: that.appModulePath + "/image/person.png",
                    Type: "Request",
                    Date: "" + sDate,
                    Text: sValue,
                    messagetype: "Post"
                }
                listArray.push(tdata);
                this.getView().getModel().setProperty("/EntryCollection", listArray);

                var busy = new sap.m.BusyDialog({ text: "Please wait a moment, we're working on it for you!.." });
                busy.open();

                // $.ajax({
                //     url: this.appModulePath + "/openaichat/test?text=" + sValue,
                //     type: "POST",
                //     timeout: 30000,
                //     success: function (data) {
                //         that.getReplayMessage(data);
                //         busy.close();
                //         that.getView().byId("newMessageInput").setValue("");
                //         that.recognition.stop();
                //     },
                //     error: function (request, status, error) {
                //         console.log(request.responseText);

                let responseText = this.chatbotReply(sValue)
                let tdatares = {
                    Author: "AI Assistant",
                    AuthorPicUrl: that.appModulePath + "/image/chatimage.png",
                    Type: "Reply",
                    Date: "" + sDate,
                    Text: responseText, //"There is a technical error, please try again...",
                    messagetype: "Error"
                }
                listArray[listArray.length - 1].messagetype = "Error";
                listArray.push(tdatares);
                that.getView().getModel().setProperty("/EntryCollection", listArray);
                busy.close();
                that.recognition.stop();
                that.scrollToBottom();
                //     }.bind(this)
                // });

            }
            else {
                MessageBox.error("Hey, Ask something");
            }

        },

        // Greeting detection
        respondToGreeting: function (message) {
            const text = message.toLowerCase();
            const greetings = ["hi", "hello", "hey", "good morning", "good afternoon", "good evening"];

            if (greetings.some(greet => text.startsWith(greet) || text.includes(greet))) {
                const replies = [
                    "Hello! How can I help you today?",
                    "Hi there 👋, what can I do for you?",
                    "Hey! Hope you’re doing well 😊",
                    "Good to see you! How can I assist?"
                ];
                return replies[Math.floor(Math.random() * replies.length)];
            }
            return null;
        },

        // Detect "Top N sales orders"
        understandTopSalesOrders: function (message) {
            const text = message.toLowerCase();
            const match = text.match(/top\s+(\d+)\s+(sales\s+orders?|so)/);
            if (match) {
                return {
                    intent: "getTopSalesOrders",
                    count: parseInt(match[1], 10)
                };
            }
            return null;
        },

        // Central reply function
        chatbotReply: function (message) {
            

            // 2. Sales Orders
            const salesOrders = this.understandTopSalesOrders(message);
            if (salesOrders) {
                // Mock response - replace with backend/API later
                return `Fetching top ${salesOrders.count} sales orders 📊... (demo data: SO1001, SO1002, SO1003...)`;
            }

            const OpenSalesOrders = this.understandOpenSalesOrders(message);
            if (OpenSalesOrders) {
                // Mock response - replace with backend/API later
                return OpenSalesOrders;
            }

            const DateBasedSalesOrders = this.understandDateBasedSalesOrders(message);
            if (DateBasedSalesOrders) {
                // Mock response - replace with backend/API later
                return DateBasedSalesOrders;
            }

            const SalesOrderAmount = this.understandSalesOrderAmount(message);
            if (SalesOrderAmount) {
                // Mock response - replace with backend/API later
                return SalesOrderAmount;
            }

            const SalesOrderQuantity = this.understandSalesOrderQuantity(message);
            if (SalesOrderQuantity) {
                // Mock response - replace with backend/API later
                return SalesOrderQuantity;
            }

            const BlockedSalesOrders = this.handleBlockedSalesOrders(message);
            if (BlockedSalesOrders) {
                // Mock response - replace with backend/API later
                return BlockedSalesOrders;
            }

            const SalesOrderStatus = this.understandSalesOrderStatus(message);
            if (SalesOrderStatus) {
                // Mock response - replace with backend/API later
                return SalesOrderStatus;
            }

            const SalesOrdersByCustomer = this.handleSalesOrdersByCustomer(message);
            if (SalesOrdersByCustomer) {
                // Mock response - replace with backend/API later
                return SalesOrdersByCustomer;
            }

            const HighValueOrders = this.handleHighValueOrders(message);
            if (HighValueOrders) {
                // Mock response - replace with backend/API later
                return HighValueOrders;
            }

            // 1. Greeting
            let reply = this.respondToGreeting(message);
            if (reply) return reply;

            // 3. Fallback
            return "Sorry, I didn’t understand that. Try saying 'Hello' or 'Top 5 sales orders'.";
        },

        understandOpenSalesOrders: function (message) {
            const text = message.toLowerCase();

            // Match "open sales orders" or "open so"
            if (text.includes("open sales orders") || text.includes("open so")) {
                return "Getting Open Sales Orders";
            }

            return null;
        },

        understandDateBasedSalesOrders: function (message) {
            const text = message.toLowerCase();

            // Match patterns like "sales orders created this week"
            if (text.includes("sales orders")) {
                if (text.includes("this week")) {
                    return `get Sales Orders By Date (this week)`;
                } else if (text.includes("today")) {
                    return `get Sales Orders By Date (today)`
                } else if (text.includes("yesterday")) {
                    return `get Sales Orders By Date (yesterday)`
                } else if (text.includes("last week")) {
                    return `get Sales Orders By Date (last week)`
                } else if (text.includes("last month")) {
                    return `get Sales Orders By Date (last month)`
                }
            }

            return null;
        },

        understandSalesOrderAmount: function (message) {
            const text = message.toLowerCase();

            // Detect "total amount" + "sales orders"
            if (text.includes("total amount") && text.includes("sales orders")) {
                let period = "all_time";

                if (text.includes("today")) period = "today";
                else if (text.includes("yesterday")) period = "yesterday";
                else if (text.includes("this week")) period = "this_week";
                else if (text.includes("last week")) period = "last_week";
                else if (text.includes("this month")) period = "this_month";
                else if (text.includes("last month")) period = "last_month";

                return `get Sales Order Total Amount ${period}`
            }

            return null;
        },

        understandSalesOrderQuantity: function (message) {
            const text = message.toLowerCase();

            // Detect "total quantity" + "sold"
            if (text.includes("total quantity") && text.includes("sold")) {
                let period = "all_time";

                if (text.includes("today")) period = "today";
                else if (text.includes("yesterday")) period = "yesterday";
                else if (text.includes("this week")) period = "this_week";
                else if (text.includes("last week")) period = "last_week";
                else if (text.includes("this month")) period = "this_month";
                else if (text.includes("last month")) period = "last_month";

                return `get Sales Order Total Quantity ${period}`
            }

            return null;
        },

        understandSalesOrderStatus: function (message) {
            const text = message.toLowerCase();

            // Look for "pending delivery"
            if (text.includes("pending delivery")) {
                return `get Sales Orders By Status pending delivery`;
            }

            // You could add more statuses here (shipped, cancelled, invoiced, etc.)
            if (text.includes("shipped")) {
                return `get Sales Orders By Status shipped`;
            }

            if (text.includes("cancelled")) {
                return `get Sales Orders By Status cancelled`;
            }

            return null;
        },

        handleBlockedSalesOrders: function (query) {
            query = query.toLowerCase();

            if (
                query.includes("blocked sales orders") ||
                query.includes("which sales orders are blocked") ||
                query.includes("blocked orders")
            ) {
                return "Here are the blocked sales orders: \nSO1203, SO1210, SO1225.";
            }

            return null; // means no match, chatbot can check next intent
        },

        handleSalesOrdersByCustomer: function (query) {
            query = query.toLowerCase();

            // regex to detect "customer <number>"
            const customerMatch = query.match(/customer\s+(\d+)/);

            if (query.includes("sales orders for customer") && customerMatch) {
                const customerId = customerMatch[1];

                // Sample mocked response for demo
                const mockOrders = {
                    "100045": ["SO1101", "SO1105", "SO1110"],
                    "100046": ["SO1120", "SO1123"]
                };

                const orders = mockOrders[customerId] || [];

                if (orders.length > 0) {
                    return `Sales orders for customer ${customerId}: ${orders.join(", ")}`;
                } else {
                    return `No sales orders found for customer ${customerId}.`;
                }
            }

            return null; // no match
        },

        handleHighValueOrders: function (query) {
            query = query.toLowerCase();

            // detect customer number in query
            const customerMatch = query.match(/customer\s+(\d+)/);

            if (
                (query.includes("high value orders") || query.includes("high-value orders")) &&
                customerMatch
            ) {
                const customerId = customerMatch[1];

                // Mock high-value orders data
                const mockHighValueOrders = {
                    "300012": [
                        { order: "SO2105", amount: 250000 },
                        { order: "SO2110", amount: 180000 },
                        { order: "SO2120", amount: 300000 }
                    ],
                    "300013": [
                        { order: "SO2150", amount: 200000 }
                    ]
                };

                const orders = mockHighValueOrders[customerId] || [];

                if (orders.length > 0) {
                    const orderList = orders
                        .map(o => `${o.order} (₹${o.amount.toLocaleString()})`)
                        .join(", ");
                    return `High-value orders for customer ${customerId}: ${orderList}`;
                } else {
                    return `No high-value orders found for customer ${customerId}.`;
                }
            }

            return null; // not matched
        },



        getReplayMessage: function (data) {
            var that = this;
            let listArray = this.getView().getModel().getProperty("/EntryCollection");
            let oFormat = DateFormat.getDateTimeInstance({ style: "medium" });
            let oDate = new Date();
            let sDate = oFormat.format(oDate);
            var replyContent = "";
            var tdata = {
                Author: "AI Assistant",
                AuthorPicUrl: that.appModulePath + "/image/chatimage.png",
                Type: "Reply",
                Date: "" + sDate
            }
            if (data.type == "message") {
                // tdata.replyContent = data.Output;
                tdata.Text = data.Output,
                    tdata.messagetype = "Post"
            } else {
                let oText = "<H6>Here are the list of Questions you can ask by selecting:</H6>";

                oText = oText + '<ul class="myFeedUl">'
                var ListItems = "";
                data.Output.forEach((element, idx) => {
                    ListItems = ListItems + '<li class="myFeedUlist">' + element + '</li>'
                });
                oText = oText + ListItems
                replyContent = oText + "</ul>"
                // replyContent = oText + "</div>"

                tdata.Text = replyContent,
                    // listArray[listArray.length - 1].messagetype = "list";
                    tdata.messagetype = "list"
                this.isListOfQns = true;
            }
            listArray.push(tdata);
            this.getView().getModel().setProperty("/EntryCollection", listArray);
            this.scrollToBottom();
        },
        scrollToBottom: function () {
            let oPage = this.getView().byId("chatPage");
            if (oPage) {
                oPage.scrollToElement(this.getView().byId("myText"), 0);
            }

        },


        onClear: function (oEvent) {
            var self = this;
            MessageBox.warning(
                "Are you sure you want to Clear the Chat?", {
                actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
                emphasizedAction: MessageBox.Action.OK,
                onClose: function (sAction) {
                    if (sAction === 'OK') {
                        self.getView().getModel().setProperty("/EntryCollection", []);
                        self.getView().byId("newMessageInput").setValue("");
                    }
                }
            }
            );

        },
        handleEmailPress: function (evt) {
            let listArray = this.getView().getModel().getProperty("/EntryCollection");
            var sBody = "";
            listArray.forEach(function (element) {
                if (element.messagetype == "Post" && element.Author !== "User") {
                    sBody += '\u2022 ' + element.Text.trim("") + "\n\n";
                }
            }.bind(this));
            URLHelper.triggerEmail(true, "Chat History", sBody, false, false, true);
        },
        handleOpenAboutDialog: function () {

            if (!this._oAboutDialog) {
                Fragment.load({
                    name: "chatuimodule.view.fragments.About",
                    controller: this
                }).then(function (oDialog) {
                    this._oAboutDialog = oDialog;
                    this.getView().addDependent(this._oAboutDialog);
                    this.onAboutDialogOpen();
                }.bind(this));
            } else {
                this.onAboutDialogOpen();
            }
        },

        onAboutDialogOpen: function () {
            this._oAboutDialog.open();

        },

        onAboutDialogClose: function () {
            this._oAboutDialog.close();
        },
        handleOpenInsightsDialog: function () {
            if (!this._oInsightsDialog) {
                Fragment.load({
                    name: "chatuimodule.view.fragments.Insights",
                    controller: this
                }).then(function (oDialog) {
                    this._oInsightsDialog = oDialog;
                    this.getView().addDependent(this._oInsightsDialog);
                    this.onInsightsDialogOpen();
                }.bind(this));
            } else {
                this.onInsightsDialogOpen();
            }
        },

        onInsightsDialogOpen: function () {
            this._oInsightsDialog.open();

        },

        onInsightsDialogClose: function () {
            this._oInsightsDialog.close();
        },


    });
});
