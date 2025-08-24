;; Distribution Agreement Contract
;; Manages distribution agreements, territory rights, and licensing terms

;; Constants
(define-constant ERR-NOT-AUTHORIZED (err u200))
(define-constant ERR-AGREEMENT-EXISTS (err u201))
(define-constant ERR-AGREEMENT-NOT-FOUND (err u202))
(define-constant ERR-INVALID-INPUT (err u203))
(define-constant ERR-TERRITORY-CONFLICT (err u204))
(define-constant ERR-EXPIRED-AGREEMENT (err u205))

;; Data Variables
(define-data-var next-agreement-id uint u1)

;; Data Maps
(define-map distribution-agreements
  { agreement-id: uint }
  {
    film-id: uint,
    distributor: principal,
    producer: principal,
    territory: (string-ascii 50),
    start-date: uint,
    end-date: uint,
    revenue-split: uint, ;; Percentage to distributor (basis points)
    minimum-guarantee: uint,
    marketing-commitment: uint,
    created-at: uint,
    status: (string-ascii 20)
  }
)

(define-map territory-rights
  { film-id: uint, territory: (string-ascii 50) }
  {
    agreement-id: uint,
    distributor: principal,
    exclusive: bool,
    start-date: uint,
    end-date: uint
  }
)

(define-map agreement-terms
  { agreement-id: uint }
  {
    theatrical-rights: bool,
    streaming-rights: bool,
    dvd-rights: bool,
    tv-rights: bool,
    merchandising-rights: bool,
    sequel-rights: bool
  }
)

;; Public Functions

;; Create distribution agreement
(define-public (create-agreement
  (film-id uint)
  (distributor principal)
  (territory (string-ascii 50))
  (start-date uint)
  (end-date uint)
  (revenue-split uint)
  (minimum-guarantee uint)
  (marketing-commitment uint)
  (exclusive bool))
  (let ((agreement-id (var-get next-agreement-id)))
    (asserts! (> end-date start-date) ERR-INVALID-INPUT)
    (asserts! (<= revenue-split u10000) ERR-INVALID-INPUT) ;; Max 100%
    (asserts! (> (len territory) u0) ERR-INVALID-INPUT)

    ;; Check for territory conflicts
    (asserts! (is-none (get-territory-rights film-id territory)) ERR-TERRITORY-CONFLICT)

    (map-set distribution-agreements
      { agreement-id: agreement-id }
      {
        film-id: film-id,
        distributor: distributor,
        producer: tx-sender,
        territory: territory,
        start-date: start-date,
        end-date: end-date,
        revenue-split: revenue-split,
        minimum-guarantee: minimum-guarantee,
        marketing-commitment: marketing-commitment,
        created-at: block-height,
        status: "active"
      }
    )

    (map-set territory-rights
      { film-id: film-id, territory: territory }
      {
        agreement-id: agreement-id,
        distributor: distributor,
        exclusive: exclusive,
        start-date: start-date,
        end-date: end-date
      }
    )

    (var-set next-agreement-id (+ agreement-id u1))
    (ok agreement-id)
  )
)

;; Set agreement terms
(define-public (set-agreement-terms
  (agreement-id uint)
  (theatrical bool)
  (streaming bool)
  (dvd bool)
  (tv bool)
  (merchandising bool)
  (sequel bool))
  (let ((agreement (unwrap! (get-agreement agreement-id) ERR-AGREEMENT-NOT-FOUND)))
    (asserts! (or (is-eq tx-sender (get producer agreement))
                  (is-eq tx-sender (get distributor agreement))) ERR-NOT-AUTHORIZED)

    (map-set agreement-terms
      { agreement-id: agreement-id }
      {
        theatrical-rights: theatrical,
        streaming-rights: streaming,
        dvd-rights: dvd,
        tv-rights: tv,
        merchandising-rights: merchandising,
        sequel-rights: sequel
      }
    )
    (ok true)
  )
)

;; Update agreement status
(define-public (update-agreement-status
  (agreement-id uint)
  (new-status (string-ascii 20)))
  (let ((agreement (unwrap! (get-agreement agreement-id) ERR-AGREEMENT-NOT-FOUND)))
    (asserts! (or (is-eq tx-sender (get producer agreement))
                  (is-eq tx-sender (get distributor agreement))) ERR-NOT-AUTHORIZED)

    (map-set distribution-agreements
      { agreement-id: agreement-id }
      (merge agreement { status: new-status })
    )
    (ok true)
  )
)

;; Extend agreement
(define-public (extend-agreement
  (agreement-id uint)
  (new-end-date uint))
  (let ((agreement (unwrap! (get-agreement agreement-id) ERR-AGREEMENT-NOT-FOUND)))
    (asserts! (or (is-eq tx-sender (get producer agreement))
                  (is-eq tx-sender (get distributor agreement))) ERR-NOT-AUTHORIZED)
    (asserts! (> new-end-date (get end-date agreement)) ERR-INVALID-INPUT)

    (map-set distribution-agreements
      { agreement-id: agreement-id }
      (merge agreement { end-date: new-end-date })
    )

    ;; Update territory rights
    (match (get-territory-rights (get film-id agreement) (get territory agreement))
      rights (map-set territory-rights
        { film-id: (get film-id agreement), territory: (get territory agreement) }
        (merge rights { end-date: new-end-date })
      )
      false
    )
    (ok true)
  )
)

;; Read-only Functions

;; Get agreement details
(define-read-only (get-agreement (agreement-id uint))
  (map-get? distribution-agreements { agreement-id: agreement-id })
)

;; Get territory rights
(define-read-only (get-territory-rights (film-id uint) (territory (string-ascii 50)))
  (map-get? territory-rights { film-id: film-id, territory: territory })
)

;; Get agreement terms
(define-read-only (get-agreement-terms (agreement-id uint))
  (map-get? agreement-terms { agreement-id: agreement-id })
)

;; Check if agreement is active
(define-read-only (is-agreement-active (agreement-id uint))
  (match (get-agreement agreement-id)
    agreement (and
      (is-eq (get status agreement) "active")
      (>= block-height (get start-date agreement))
      (<= block-height (get end-date agreement))
    )
    false
  )
)

;; Get next agreement ID
(define-read-only (get-next-agreement-id)
  (var-get next-agreement-id)
)
