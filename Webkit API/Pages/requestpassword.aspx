<%@ Page Language="C#" AutoEventWireup="true" CodeBehind="requestpassword.aspx.cs" Inherits="TopLogic.WebApi.Pages.requestpassword" %>

<!DOCTYPE html>

<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <meta charset="utf-8" />
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="" />
    <meta name="author" content="" />

    <title>Change Password</title>
    <link rel="shortcut icon" type="images/x-icon" href="../Resources/insular.ico" />

    <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/kognise/water.css@latest/dist/light.min.css"/>
    <link rel="stylesheet" href="https://stackpath.bootstrapcdn.com/bootstrap/4.4.1/css/bootstrap.min.css" integrity:"sha384-Vkoo8x4CGsO3+Hhxv8T/Q5PaXtkKtu6ug5TOeNV6gBiFeWPGFN9MuhOf23Q9Ifjh" crossorigin:"anonymous"/>
     
    <!-- Custom Style -->
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font: 16px "Arial", sans-serif;
            color: #5b5e5e;
        }

        form {
            padding: 40px;
        }

        label {
            display: block;
            text-align: center;
			font-size: 18px;
			font-family: Arial;
        }

        button {
            border-radius: 0;

        }

		.card {
		  border-radius: 0 !important;
		  box-shadow: 0px 5px 7px 3px rgba(82, 63, 105, 0.08);
		  border: 0; }
		  .card .card-header {
			border-bottom: 0;
			background-color: white; }
		  .card .card-title {
			margin-bottom: 0;
			color: black;
			font-weight: 300; }
		  .card .card-body {
			border: 0; }
			
        h2 {
			text-align: center;
            color: #0d0c0c;
            font-size: 30px;
            font-weight: 500;
			font-family: Arial;
        }
		
		h3 {
			text-align: center;
            color: #333030	;
            font-size: 12px;
            font-weight: 400;
			font-family: Arial;
        }

        h4 {
			text-align: center;
            color: #333030	;
            font-size: 25px;
            font-weight: 400;
			font-family: Arial;
        }

		h6 {
			text-align: center;
            color: #333030	;
            font-size: 12px;
            font-weight: 400;
			font-family: Arial;
        }
		
        p {
			font-family: Arial;
            font-size: 16px;
            color: #5b5e5e;
            line-height: 26px;
            margin: 0 0 16px;
            text-align: left;
        }

        .btn-brand-primary {
			font-family: Arial;
            background-color: #00A82D;
            color: #fff !important;
            box-shadow: 0 4px 8px 0 rgba(0,0,0,0.1);
        }

        .btn-brand-primary:hover,
        .btn-brand-primary:active,
        .btn-brand-primary:focus {
            background-color: #00A82D !important;
            border-color: #00A82D !important;
			border: none;
			-moz-box-shadow: none;
			-webkit-box-shadow: none;
			box-shadow: none;
        }

        .bg-brand-secondary {
            background-color: #ebebeb;

        }

		.content-card {
		  max-width: 450px;
		  padding: 85px 0px 0px 0px;
		  height: 100%;
		  border-color: white;
		  border-radius: 0px;
		  border: none; }

		.content-padding {
		  padding: 0px 40px 0px 40px; }
		  
		.form-md {
            width: 95vw;
        }
		
        .form-center {
            text-align: center;
            margin: 0 auto;
            position: absolute;
            top: 40%;
            left: 50%;
            transform: translate(-50%, -50%);
        }
        .d-none {
            display: none;
        }
		
	
    </style>

    <style>
        @media (min-width: 576px) {}

        @media (min-width: 768px) {
            .form-md {
                width: 35vw;
            }

        }

        @media (min-width: 992px) {}

        @media (min-width: 1200px) {}
    </style>

    <script type="text/javascript">
        function showModal(message) {
            $(document).ready(() => {
                const modal = $('#modalShowAlert');

                //alert(message);

                modal.on('show.bs.modal', function (e) {
                    modal.find('#lblMessage').html(message);
                });

                modal.on('shown.bs.modal', function (e) {
                    modal.find('#lblMessage').html(message);
                });

                //Reset Modal
                modal.on('hidden.bs.modal', function (e) {
                    modal.find('#lblMessage').html("{message}");
                    modal.find('#txtMobileNo').val("");
                });

                $("#modalShowAlert").modal('show');
            })
        }

    </script>

</head>
<body class="bg-brand-secondary">
    <main>
        <div class="form-center form-md bg-white">
			<div class="card">
 				<div class="card-body p-0 m-0">
                        <form runat="server"  id="formInfo" class="sp-form">
                            <asp:ScriptManager ID="ScriptManagerMain" runat="server" EnableCdn="true" />
                                <asp:UpdatePanel ID="UpdatePanel" runat="server">
                                    <ContentTemplate>
                                        <h2 class="card-title text-center center ">Change Your Password</h2>
					                    <%--<h6 class="pt-1 mt-1">Please create a new one that you don't use anywhere else.</h6>--%>
						                <div class="row content-padding">
							                <div class="col-sm-12 user-input-wrp pt-2 mt-2">
                                                <asp:TextBox ID="txtNewPassword" ClientIDMode="Static" style="outline:none; box-shadow:none;" PlaceHolder="Enter New Password" aria-describedby="New Password" runat="server" CssClass="form-control mt-2 text-center" TextMode="Password" AutoComplete="Off" maxlength="15"></asp:TextBox>
								                <%--<input type="password" class="form-control mt-2 text-center" style="outline:none; box-shadow:none;" id="txtNewPassword" placeholder="Enter New Password" aria-describedby="New Password" @*value="@Password1"*@ runat="server"/>--%>
								                <h6 class="mb-1" style="color:#aeabab">The password must be 8-15 characters, and must <em>not</em> contain spaces.</h6>
							                </div>
							                <div class="col-sm-12 user-input-wrp pt-2 mt-2">
                                                <asp:TextBox ID="txtConfirmPassword" ClientIDMode="Static" style="outline:none; box-shadow:none;" PlaceHolder="Confirm Password" aria-describedby="Confirm Password" runat="server" CssClass="form-control mt-2 text-center" TextMode="Password" AutoComplete="Off" maxlength="15"></asp:TextBox>
								                <%--<input type="password" class="form-control mt-2 text-center" style="outline:none; box-shadow:none;" id="txtConfirmPassword" placeholder="Confirm Password" aria-describedby="Confirm Password" @*value="@Password1"*@ runat="server"/>--%>
								                <h6 class="mb-1" style="color:#aeabab">To confirm, type the new password again.</h6>
							                </div>
						                </div>
						                <div class="row content-padding mt-3 ">
							                <div class="col-sm-12 text-center center ">
								                <button runat="server" type="button" id="btnReset" class="btn-brand-primary" onserverclick="btnreset_Click">Reset Password</button>
							                </div>
						                </div>
                                    </ContentTemplate>
                            </asp:UpdatePanel>				
					    </form>

					    <%--<div class="row m-0 content-padding">
						    <div class="col-sm-12 text-center center ">
							    <h3 class="mb-3" style="color:#aeabab">You received this email because we received a request to reset your password for your account. If you didn't request to reset your password, you can safely delete this email.</h3> 
						    </div>
					    </div>	--%>
                </div>
            </div>
        </div>
    </main>

    <!-- MODAL OTP VERIFY-->
     <div class="modal fade" tabindex="-1" role="dialog" id="modalShowAlert">
        <div class="modal-dialog modal-dialog-centered" role="document">
          <div class="modal-content">
            <div class="modal-body p-5">
                <div class="bg-white text-center">        
                    <h4 class="mb-3" id="lblMessage">{message}</h4>                
                     <button type="button" class="mt-5 btn-brand-primary" data-dismiss="modal">Close</button>
                </div>
            </div>
          </div>
        </div>
      </div>

    <footer class="footer">
		
	</footer>

    <script src="https://code.jquery.com/jquery-3.4.1.slim.min.js" integrity="sha384-J6qa4849blE2+poT4WnyKhv5vZF5SrPo0iEjwBvKU7imGFAV0wwj1yYfoRSJoZ+n" crossorigin="anonymous"></script>
    <script src="https://cdn.jsdelivr.net/npm/popper.js@1.16.0/dist/umd/popper.min.js" integrity="sha384-Q6E9RHvbIyZFJoft+2mJbHaEWldlvI9IOYy5n3zV9zzTtmI3UksdQRVvoxMfooAo" crossorigin="anonymous"></script>
    <script src="https://stackpath.bootstrapcdn.com/bootstrap/4.4.1/js/bootstrap.min.js" integrity="sha384-wfSDF2E50Y2D1uUdj0O3uMBJnjuUD4Ih7YwaYd1iqfktj0Uod8GCExl3Og8ifwB6" crossorigin="anonymous"></script>

</body>
</html>
