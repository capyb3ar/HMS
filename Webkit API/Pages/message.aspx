<%@ Page Language="C#" AutoEventWireup="true" CodeBehind="message.aspx.cs" Inherits="TopLogic.WebApi.Pages.message" %>

<!DOCTYPE html>

<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <title>Insular</title>

    <link rel="shortcut icon" type="images/x-icon" href="../Resources/insular.ico" />

    <style>
        @import "https://fonts.googleapis.com/css?family=Poppins:300,400,500,600,700";
        body {
        font-family: 'Poppins', sans-serif;
        text-align: center;
        justify-content: center;
        }

        .card {
        justify-content: center;
        padding: 15px;
        background-color: #F7F7F7;
        height: 300px;
        width: 30%;
        margin: auto;
        position: absolute;
        top: 0; left: 0; bottom: 0; right: 0;
        }

        .card div {
        vertical-align: middle;
            top: 11px;
            left: 0px;
        }

        .btn-change-pass{
        width: 300px;
        max-width: 300px;
        padding: 5px;
        margin-top: 10px;
        font-family: 'Poppins', sans-serif;
        font-size: 15px;
        border: none;
        height: 40px;
        background-color: #00A82D;
        color: white;
        box-shadow: 0 4px 8px 0 rgba(0,0,0,0.1);
        }

        .btn-change-pass:active {
        background-color: #00A82D;
        }

        .small-bottom {
        text-align: center;
        margin-top: 10px;
        }

        .modal-title{
		margin:0;
		text-align:center;
		line-height:1.42857143;
		}

		.modal-content{
		-webkit-box-shadow:0 5px 15px rgba(0,0,0,.5);
		box-shadow:0 5px 15px rgba(0,0,0,.5);
        height: 295px;
		}

		.modal-header{
		min-height:16.43px;
		padding:15px;
		border-bottom:1px solid #e5e5e5
		}

		.modal-body{
		position:relative;
		padding:15px
		}

		.row{
		margin-right:-15px;
		margin-left:-15px
		}

		.col-sm-12{
		width:100%
		}

		.text-center{
		text-align:center
		}

        .well {
        min-height: 20px;
        padding: 19px;
        margin-bottom: 20px;
        background-color: #f5f5f5;
        border: 1px solid #e3e3e3;
        border-radius: 4px;
        -webkit-box-shadow: inset 0 1px 1px rgba(0,0,0,.05);
        box-shadow: inset 0 1px 1px rgba(0,0,0,.05)
        }

      </style>

</head>
<body>
    <div class="card">
      <div>
             <div class="modal-content">
                <div class="modal-header">
                    <asp:Label ID="lblMessage" runat="server" Style="font-weight: bold; font-size: 25px;"></asp:Label>
                </div>
                <div class="modal-body">
                    <div class="row">
                        <div class="col-sm-12 text-center">
                            <div class="well">
                                <asp:Label ID="lblMessages" runat="server" CssClass="small-bottom"  ></asp:Label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>  
      </div>
    </div>
</body>
</html>
