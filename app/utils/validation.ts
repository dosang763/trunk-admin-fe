export const REGEX_LATIN = /^[a-zA-Z0-9 *.!@$%^&(){}[\]:;<>,.?/#~_+\-=|\\]*$/;
export const REGEX_USERNAME = /^[A-Za-z \-']+$/g;

export const VALIDATOR = {
  email: {
    required: {
      value: true,
      message: "Email is a required field.",
    },
    validate: {
      regex: (val: string) => {
        const regex = /^[\w!.%+\\-]*@\w+([\\.-]?\w+)*(\.\w{2,3})+$/;
        if (!regex.test(val.trim())) {
          return "Please enter a valid email address.";
        }
      },
    },
  },
  userName: {
    required: {
      value: true,
      message: "Username is a required field.",
    },
    // pattern: {
    //     value: /^[a-zA-Z]+(([',. -][a-zA-Z ])?[a-zA-Z]*)*$/i,
    //     message: "This is not a valid username format",
    // },
  },
  password: {
    required: {
      value: true,
      message: "Password is a required field.",
    },
  },
};

export const MSG_ERROR = {
  EMAIL_EXISTED: {
    type: "admin/create/email/existed",
    message: "The email already exists.",
  },
  USERNAME_EXISTED: {
    type: "admin/create/username/existed",
    message: "The username already exists.",
  },
  ADMIN_NOT_EXIST: {
    type: "admin/delete/username/existed",
    message: "This account does not exist.",
  },
  USER_NOT_EXIST: {
    type: "user/delete/id/existed",
    message: "This account does not exist.",
  },
  RECORD_NOT_EXIST: {
    type: "request/update/id/existed",
    message: "Request does not exist.",
  },
};
