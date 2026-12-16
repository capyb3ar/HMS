<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Reset password</title>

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
        width: 40%;
        margin: auto;
        position: absolute;
        top: 0; left: 0; bottom: 0; right: 0;
        }

        .card div {
        vertical-align: middle;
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
		margin:0;
		line-height:1.42857143;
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
		height: 345px;
		}

		.modal-header{
		min-height:16.43px;
		padding:15px;
		text-align:center;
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

		.well{
        min-height: 20px;
        padding: 19px;
        margin-bottom: 20px;
        background-color: #f5f5f5;
        border: 1px solid #e3e3e3;
        border-radius: 4px;
        -webkit-box-shadow: inset 0 1px 1px rgba(0,0,0,.05);
        box-shadow: inset 0 1px 1px rgba(0,0,0,.05)
        }
		
		@media screen and (max-width: 1080px) {
		  .card {
			width: 70%;
		  }
		}
		
		@media screen and (max-width: 400px) {
		  .card {
			width: 90%;
			position: inherit;
		  }
		}
		
		@media screen and (max-width: 900px) {
		  .card {
			width: 90%;
		  }
		  
		  .btn-change-pass{
			width: 200px;
			margin-bottom:10px;
		  }
		}
      </style>
    </meta>
  </head>
  <body>
		<div class="card">
			<div>
				<div class="modal-content">
					<div class="modal-header">
						<h1>Welcome to Insular Member App</h1>
					</div>
					<div class="modal-body">
						<div class="row">
							<div class="col-sm-12 text-center">
								<p class="small-bottom">To completely reset your password and secure your account please click the confirmation button below.</p>
								<br />
								<a href ='{verifylink}'><button class="btn-change-pass">Confirm</button></a>
							</div>
						</div>
					</div>
				</div> 
			</div>
		</div>
  </body>
</html>