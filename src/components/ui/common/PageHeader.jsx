import React from "react";

/**
 * Consistent page heading used across inner pages.
 * `icon` is a decorative element (antd icon), `actions` is optional right-aligned content.
 */
const PageHeader = ({ icon, title, subtitle, actions }) => (
  <header className="page-header">
    {icon ? (
      <div className="page-header__icon" aria-hidden="true">
        {icon}
      </div>
    ) : null}
    <div className="page-header__text">
      <h1 className="page-header__title">{title}</h1>
      {subtitle ? <p className="page-header__subtitle">{subtitle}</p> : null}
    </div>
    {actions ? <div className="page-header__actions">{actions}</div> : null}
  </header>
);

export default PageHeader;
