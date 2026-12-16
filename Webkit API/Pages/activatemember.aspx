<%@ Page Language="C#" AutoEventWireup="true" CodeBehind="activatemember.aspx.cs" Inherits="TopLogic.WebApi.Pages.activatemember" %>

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
        height: 350px;
        width: 30%;
        margin: auto;
        position: absolute;
        top: 0; left: 0; bottom: 0; right: 0;
        }

        .card div {
        vertical-align: middle;
        }

        .small-bottom {
        text-align: center;
        margin-top: 10px;
        }
      </style>

    </head>
  <body>
    <div class="card">
      <div>
        <h1>Your account is successfully Activated.</h1>       
        <br />
        <p class="small-bottom">You may now login using your registered credentials.</p>
        <br />
        
      </div>
    </div>
  </body>
</html>