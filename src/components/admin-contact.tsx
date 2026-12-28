const email = process.env.NEXT_PUBLIC_ADMIN_EMAIL;

/** Tells teachers how to get an invite. */
export function AdminContact() {
  return (
    <>
      Tài khoản giảng viên cần link mời.{" "}
      {email ? (
        <>
          Hãy viết cho quản trị viên qua <a href={`mailto:${email}`}>{email}</a>.
        </>
      ) : (
        "Hãy liên hệ quản trị viên để nhận link."
      )}
    </>
  );
}
